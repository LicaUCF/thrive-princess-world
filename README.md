# Thrive Princess World (ThrivePath P2P)
A decentralized, local-first Web3 application. It features a gamified educational system with reward points that can be redeemed via local partners [Please note this is for class only and no points are redeemable at this time.] I chose a 1986 Super Mario World aesthetic and Princess Peach colors (`peach-theme.css`). The app was built with **React 19**, **Vite**, **Bootstrap 5**, **Dexie.js (IndexedDB)**, **Web Crypto API**, **Wagmi/Viem**, and **Solidity/Foundry** on **Base Sepolia**.

- **author:** Aline Silva (COP5818 Final Project)
- **live page:** `https://licaucf.github.io/thrive-princess-world/`
- **GitHub Repository:** `https://github.com/LicaUCF/thrive-princess-world`
- **base Sepolia Smart Contract (`Chain ID 84532`):** `ThrivePathRewardsCOP5818` at `0xD469fD317066bAdE3ccd4B5e8726169Ae85Bc0e6`

---

# Prerequisites

- **Node.js** v20+ (v22 recommended) and **npm**
- web browser (Opera, Brave, Ecosia, etc.) with IndexedDB enabled
- optional for on-chain reward verification: **MetaMask** connected to **base Sepolia** (`Chain ID 84532`) with base Sepolia test ETH [Please note this is for class only and no points are redeemable at this time.]

---

# How to install and local startup

1. **Install frontend dependencies:**
   - Run `cd frontend`
   - Run `npm install`

2. **Configure environment variables:**
   - Copy `frontend/.env.example` to `frontend/.env` and set `VITE_MAKER_LOG_KEY` if you want to test the Game Maker Internal Log passcode gate.

3. **Set up local development server:**
   - Run `npm run dev`
   - Open local vite url `http://localhost:5173`.

---

# Workflow, Storage, and on-chain records

## 1. What the user does in the browser
The user opens the app in the browser, completes local registration/login (with credentials salted and hashed via the **Web Crypto API**), and optionally connects a wallet on **base Sepolia** (`Chain ID 84532`) via `WalletGate.jsx` and `wagmi.js`. From the dashboard (`App.jsx`), the user navigates across **ThriveEDU** (`ThriveEduScreen.jsx`), **Rewards** (`RewardsScreen.jsx`), and **Certificates** (`CertificatesScreen.jsx`), completes lessons (`+10` points) and module quizzes (`+20` bonus points plus a generated certificate code), works with fictional scenario figures (such as `$2,500.00` monthly income and `$1,800.00` expenses), and redeems earned points for simulated credits/rewards.

## 2. Points & redemption (App vs. Base Sepolia Contract)
- **Local app rewards (`db.js`):** Completing a lesson awards `10` points and passing a module quiz awards `20` bonus points in `IndexedDB`.
- **On-chain contract (`ThrivePathRewardsCOP5818`):** `claimPoints(amount)` credits points on-chain, and `_burnForCredit(pointsToBurn)` requires at least `100` points (`pointsToBurn >= 100`) and calculates `creditUnits = pointsToBurn / 10` (`100` points = `10` credit units) across `redeemForLoanCredit`, `redeemForInternetCredit`, `redeemForElectricityCredit`, `redeemCertCredit`, and `redeemForCellCredit`.
- **Proposal update note:** Earlier P1 proposal drafts described simulated loan credit conversion rates (`$1.00` per `200` points / `100` points = `$0.50` credit) for an Express/SQLite prototype; the deployed `ThrivePathRewardsCOP5818` smart contract implements `creditUnits = pointsToBurn / 10` (minimum `100` points) on Base Sepolia for class demonstration only.

## 3. What IndexedDB (`Dexie.js`) stores
**Dexie.js** stores/persists the app's local-first state in browser **IndexedDB** (`ThrivePrincessWorldDB` in `db.js`) across seven object stores:
- `profiles`: player ID, email, name, demographics, partner selections, geolocation metadata, `passwordSalt`, and SHA-256 `passwordHash`
- `registration_log` & `maker_internal_log`: local registration/login audit events and Game Maker log entries
- `progress`: selected character (`peach`), completed lessons, and passed quizzes
- `budgets`: local monthly budget submissions (`userAddress`, `month`, `income`, `expenses`, `efficiencyPct`)
- `rewards`: local `pointsBalance` per user
- `certificates`: earned module certificates and verification codes

## 4. What is vs. isn't recorded on-chain on base Sepolia (`0xD469fD317066bAdE3ccd4B5e8726169Ae85Bc0e6`)
- **Recorded on-chain:** Only explicit blockchain transactions submitted through the wallet connection (`contract.js` / `wagmi.js`)—specifically `claimPoints` and category credit redemptions (`loan`, `internet`, `electricity`, `certificate`, `cell`) along with `PointsClaimed` / `PointsRedeemed` events and transaction hashes—are recorded on **base Sepolia** (`Chain ID 84532`).
- **Not recorded on-chain:** Local registration/login credential hashes, profile/partner preferences, lesson/quiz progress, and local budget entries stay off-chain in **IndexedDB** so normal browser play stays local-first and private with zero gas costs for routine interactions.

## 5. How to verify after reloading the app
After registering, completing a lesson/quiz, or updating points in the browser, refresh the page (`Command + Shift + R` or `F5`) or close and reopen the tab, then sign back in or inspect the dashboard to confirm your local progress, certificates, and point balance remain intact. You can also inspect **IndexedDB → ThrivePrincessWorldDB** in browser DevTools (`Application → IndexedDB`) and verify any wallet transaction hash on Base Sepolia (`0xD469fD317066bAdE3ccd4B5e8726169Ae85Bc0e6`).

---

Note about this stage of the game:
1. All dollar figures, budgets, and debt balances are fictional data (USD); no real bank connections, live fiat payments, or mainnet cryptocurrency transfers are used.
2. Local-first IndexedDB storage is scoped to the user's browser profile unless exported or synced on-chain via a connected Base Sepolia wallet.
3. On-chain reward calls require MetaMask configured for Base Sepolia (84532) and testnet ETH for gas.
