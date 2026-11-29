import Dexie from 'dexie';

export const db = new Dexie('ThrivePrincessWorldDB');

db.version(1).stores({
  profiles: 'playerId, email, firstName, lastName, createdAt',
  registration_log: '++id, playerId, email, eventType, timestamp',
  maker_internal_log: '++id, playerId, country, region, city, timestamp',
  progress: 'playerId, characterId, updatedAt',
  budgets: '++id, userAddress, month, income, expenses, efficiencyPct, createdAt',
  rewards: 'userAddress, pointsBalance, updatedAt',
  certificates: '++id, playerId, moduleId, moduleTitle, issuedAt'
});

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPasswordWithSalt(password, existingSaltHex = null) {
  const saltBytes = existingSaltHex
    ? new Uint8Array(existingSaltHex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bytesToHex(saltBytes);

  const encoder = new TextEncoder();
  const data = encoder.encode(`${saltHex}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return {
    saltHex,
    hashHex: bytesToHex(digest)
  };
}

export async function detectGeoLocation() {
  const fallback = {
    city: 'Unknown',
    region: 'Unknown',
    country: 'Unknown',
    latitude: null,
    longitude: null,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    source: 'browser-timezone'
  };

  try {
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const geo = await res.json();
      return {
        city: geo.city || fallback.city,
        region: geo.region || fallback.region,
        country: geo.country_name || geo.country || fallback.country,
        latitude: geo.latitude ?? null,
        longitude: geo.longitude ?? null,
        timezone: geo.timezone || fallback.timezone,
        source: 'ipapi'
      };
    }
  } catch {
    // Ignore network/adblocker errors and return fallback
  }

  return fallback;
}

export async function registerPlayer(profileData) {
  const playerId = profileData.playerId.trim().toLowerCase();
  const email = profileData.email.trim().toLowerCase();
  const password = profileData.password;

  if (!playerId || !email || !password) {
    throw new Error('Player ID, Email, and Password are required.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const existingById = await db.profiles.get(playerId);
  if (existingById) {
    throw new Error('That Player ID is already taken. Choose another ID or log in.');
  }

  const existingByEmail = await db.profiles.where('email').equals(email).first();
  if (existingByEmail) {
    throw new Error('That email is already registered. Please log in.');
  }

  const { saltHex, hashHex } = await hashPasswordWithSalt(password);
  const geo = await detectGeoLocation();
  const now = Date.now();

  const { password: _p, confirmPassword: _cp, ...safeFields } = profileData;

  const record = {
    ...safeFields,
    playerId,
    email,
    geo,
    passwordSalt: saltHex,
    passwordHash: hashHex,
    createdAt: now
  };

  const makerEntry = {
    playerId,
    fullName: `${record.firstName} ${record.lastName}`,
    email: record.email,
    phone: record.phone,
    address: record.address,
    demographics: {
      ageGroup: record.ageGroup || 'Unspecified',
      gender: record.gender || 'Unspecified',
      profession: record.profession,
      educationalLevel: record.educationalLevel,
      income: record.income
    },
    partners: {
      companies: record.companies || '',
      loans: record.loans || '',
      cell: record.cell || '',
      electricity: record.electricity || ''
    },
    country: geo.country,
    region: geo.region,
    city: geo.city,
    timezone: geo.timezone,
    coordinates:
      geo.latitude !== null && geo.longitude !== null
        ? `${geo.latitude}, ${geo.longitude}`
        : 'N/A',
    credentialFingerprint: `sha256:${hashHex.slice(0, 16)}`,
    timestamp: now
  };

  await db.transaction(
    'rw',
    db.profiles,
    db.registration_log,
    db.maker_internal_log,
    db.progress,
    db.rewards,
    async () => {
      await db.profiles.put(record);

      await db.registration_log.add({
        playerId,
        email,
        fullName: `${record.firstName} ${record.lastName}`,
        passwordHashPrefix: `${hashHex.slice(0, 12)}...`,
        eventType: 'REGISTERED',
        timestamp: now
      });

      await db.maker_internal_log.add(makerEntry);

      await db.progress.put({
        playerId,
        characterId: 'peach',
        completedLessons: [],
        passedQuizzes: [],
        updatedAt: now
      });

      await db.rewards.put({
        userAddress: playerId,
        pointsBalance: 0,
        updatedAt: now
      });
    }
  );

  const webhookUrl = import.meta.env.VITE_MAKER_WEBHOOK_URL;
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game: 'Thrive Princess World', registration: makerEntry })
    }).catch(() => {});
  }

  return record;
}

export async function loginPlayer(identifierInput, passwordInput) {
  const identifier = identifierInput.trim().toLowerCase();
  if (!identifier || !passwordInput) {
    throw new Error('Enter your Player ID (or Email) and Password.');
  }

  let profile = await db.profiles.get(identifier);
  if (!profile) {
    profile = await db.profiles.where('email').equals(identifier).first();
  }
  if (!profile) {
    throw new Error('Account not found. Check your Player ID/Email or register.');
  }

  const { hashHex } = await hashPasswordWithSalt(passwordInput, profile.passwordSalt);
  if (hashHex !== profile.passwordHash) {
    throw new Error('Invalid password. Please try again.');
  }

  await db.registration_log.add({
    playerId: profile.playerId,
    email: profile.email,
    fullName: `${profile.firstName} ${profile.lastName}`,
    eventType: 'LOGIN_SUCCESS',
    timestamp: Date.now()
  });

  return profile;
}

export async function setPlayerCharacter(playerId, characterId) {
  const key = playerId.toLowerCase();
  const current = (await db.progress.get(key)) || {
    playerId: key,
    characterId: 'peach',
    completedLessons: [],
    passedQuizzes: []
  };
  await db.progress.put({
    ...current,
    characterId,
    updatedAt: Date.now()
  });
}

export async function completeGameLesson(playerId, lessonKey, points = 10) {
  const key = playerId.toLowerCase();
  return db.transaction('rw', db.progress, db.rewards, async () => {
    const current = (await db.progress.get(key)) || {
      playerId: key,
      characterId: 'peach',
      completedLessons: [],
      passedQuizzes: []
    };

    if (current.completedLessons.includes(lessonKey)) {
      const reward = await db.rewards.get(key);
      return { alreadyCompleted: true, pointsBalance: reward?.pointsBalance ?? 0 };
    }

    const updatedLessons = [...current.completedLessons, lessonKey];
    await db.progress.put({
      ...current,
      completedLessons: updatedLessons,
      updatedAt: Date.now()
    });

    const reward = await db.rewards.get(key);
    const nextBalance = (reward?.pointsBalance || 0) + points;
    await db.rewards.put({
      userAddress: key,
      pointsBalance: nextBalance,
      updatedAt: Date.now()
    });

    return { alreadyCompleted: false, pointsBalance: nextBalance };
  });
}

export async function awardModuleCertificate({
  playerId,
  playerName,
  moduleId,
  moduleTitle,
  scorePct,
  bonusPoints = 20
}) {
  const key = playerId.toLowerCase();
  const now = Date.now();

  return db.transaction('rw', db.progress, db.rewards, db.certificates, async () => {
    const current = (await db.progress.get(key)) || {
      playerId: key,
      characterId: 'peach',
      completedLessons: [],
      passedQuizzes: []
    };

    const alreadyPassed = current.passedQuizzes.includes(moduleId);
    const updatedQuizzes = alreadyPassed
      ? current.passedQuizzes
      : [...current.passedQuizzes, moduleId];

    await db.progress.put({
      ...current,
      passedQuizzes: updatedQuizzes,
      updatedAt: now
    });

    const existingCert = await db.certificates
      .where('playerId')
      .equals(key)
      .filter((c) => c.moduleId === moduleId)
      .first();

    let certId = existingCert?.id;
    if (!existingCert) {
      certId = await db.certificates.add({
        playerId: key,
        playerName,
        moduleId,
        moduleTitle,
        scorePct,
        certificateCode: `TPW-${moduleId.toUpperCase()}-${String(now).slice(-6)}`,
        issuedAt: now
      });

      const reward = await db.rewards.get(key);
      const nextBalance = (reward?.pointsBalance || 0) + bonusPoints;
      await db.rewards.put({
        userAddress: key,
        pointsBalance: nextBalance,
        updatedAt: now
      });
    }

    return { alreadyPassed, certId };
  });
}
