# Visit Planner for ArcGIS Pro

**Version 1.0.0**

Visit Planner is an ArcGIS Pro geoprocessing tool that builds a weekly customer-visit plan for every sales route.

For every route it splits the customers into geographic day groups across the working week (Saturday to Thursday):

- Customers who are close to each other are visited on the same day.
- Neighbouring areas fall on consecutive days.
- Every day of a route gets almost the same number of customers.

The tool produces three outputs:

- The Excel upload sheet that your sales system imports.
- A details workbook with a Data Quality report.
- Map layers in ArcGIS Pro.

It can also publish a password-protected web dashboard for each branch to **your own** Cloudflare account.

---

## Contents

1. [What you need](#1-what-you-need)
2. [Installation](#2-installation)
3. [Preparing the customers sheet](#3-preparing-the-customers-sheet)
4. [Running the tool](#4-running-the-tool)
5. [Tool parameters](#5-tool-parameters)
6. [Outputs](#6-outputs)
7. [Data Quality report](#7-data-quality-report)
8. [Updating an existing plan](#8-updating-an-existing-plan)
9. [Publishing dashboards to Cloudflare](#9-publishing-dashboards-to-cloudflare)
10. [How the distribution works](#10-how-the-distribution-works)
11. [How it works inside](#11-how-it-works-inside)
12. [Run log and version](#12-run-log-and-version)
13. [Troubleshooting](#13-troubleshooting)
14. [Privacy and security](#14-privacy-and-security)
15. [Credits](#15-credits)

---

## 1. What you need

| Requirement | Needed for | Notes |
|---|---|---|
| Windows 10 / 11 | Everything | |
| **ArcGIS Pro 3.x** | Everything | Tested on ArcGIS Pro 3.6. It must be licensed and signed in as usual. |
| Microsoft Excel | The PivotTable in the upload sheet (optional) | Without Excel the tool still creates every file, just without the PivotTable. |
| **Node.js (LTS)** | Publishing dashboards only | Free download from <https://nodejs.org>. Choose the LTS version and keep the default options. |
| **A Cloudflare account** | Publishing dashboards only | Free. See [section 9](#9-publishing-dashboards-to-cloudflare). |

You do **not** need Node.js or Cloudflare if you only want the Excel files and the map layers.

---

## 2. Installation

1. Download the tool from <https://github.com/AhmedLaban9999/visit-planner>:
   1. Click **Code > Download ZIP**.
   2. Extract it to a permanent location on your PC, for example `D:\Tools\Visit Planner`.
   - Keep all the files together. The tool needs the `web` folder next to `VisitPlanner.pyt`.
   - Avoid moving the folder after installation. If you do move it, run `Install.bat` again.
2. If you plan to publish dashboards, install **Node.js (LTS)** first.
3. Double-click **`Install.bat`**. It:
   - installs the Cloudflare publisher, if Node.js is present (needs an internet connection);
   - creates the ArcGIS Pro project **`Visit Planner.aprx`** in the same folder, with the toolbox, a map and a default geodatabase.
4. Open **`Visit Planner.aprx`** in ArcGIS Pro.
5. In the **Catalog** pane, expand **Toolboxes > VisitPlanner.pyt** and open **Distribute Customer Visits**.

### Allowing the toolbox to run (first time only)

ArcGIS Pro asks you to confirm before it runs Python toolboxes.

- If a message asks whether to trust or allow the toolbox code, choose **Yes**.
- If the toolbox shows a red **!** mark, or it does not open:
  1. In the Catalog pane, right-click **VisitPlanner.pyt**.
  2. Choose **Refresh Python Toolbox Access Permission** (or the similar permission option in your Pro version).
  3. Allow it.

> The toolbox is encrypted. You can run it, but its code cannot be opened or edited.

---

## 3. Preparing the customers sheet

The input is one Excel file (`.xlsx`, `.xlsm`) or CSV file. Each row is one customer on one route. Column names must match exactly; extra columns are allowed and ignored.

| Column | Required | Description |
|---|---|---|
| `Sales Office` | **Yes** | Branch name. The tool makes one plan and one dashboard for each Sales Office. |
| `Route ID` | **Yes** | Route (vehicle / salesman) code. Customers are distributed inside each route. |
| `Customer SAP Code` | **Yes** | Customer code. |
| `LATITUDE` | **Yes** | Customer latitude in decimal degrees (for example `30.0444`). |
| `LONGITUDE` | **Yes** | Customer longitude in decimal degrees (for example `31.2357`). |
| `SOff.` | No | Sales office code. It is copied to the upload sheet. |
| `Route Name` | No | Shown in the outputs and the dashboard. |
| `Customer Name` | No | Shown in the outputs and the dashboard. |

### Rules the tool applies to the input

- **Only customers without a usable location are excluded.** A latitude or longitude is not usable when it is empty, not a number, or zero (or close to zero).
  - Excluded customers are listed in the **Excluded** sheet and in the **Data Quality** report.
  - Correct their coordinates and run again to include them.
- **The sheet should contain real, active customers only.** Remove placeholder accounts before running, for example gifts & samples accounts or "new customer" accounts. The tool does not detect them; it plans them like any other customer.
- **Duplicate rows:** if the same customer appears more than once on the same route, it is planned once. Every copy gets the same visit days, and all copies stay in the upload sheet.
- **Customers on several routes:** a customer listed on two or more routes is planned separately on each route. This is reported as information, not as an error.
- Text values (codes, names) are written to the upload sheet exactly as they were read.

---

## 4. Running the tool

1. Open **Distribute Customer Visits**.
2. **Customers File:** choose your Excel or CSV file.
   - For Excel, pick the **Sheet Name**. The first sheet is selected by default.
3. The **Branches** table fills itself with one row per `Sales Office` found in the sheet. For every row:
   - Check or change the **Dashboard Name**. Use English letters and numbers, for example `Cairo TetraPak`.
   - Enter the **Branch Latitude** and **Branch Longitude**, which is the warehouse or branch location the vehicles start from.
4. Choose **Visit Days per Week**.
5. Check the **Output Folder**. By default it is the input file's folder, and each branch gets its own subfolder inside it.
6. Optional:
   - Expand **Update Existing Plan** to keep existing customers on their current days (see [section 8](#8-updating-an-existing-plan)).
   - Tick **Publish Dashboards to my Cloudflare account** (see [section 9](#9-publishing-dashboards-to-cloudflare)).
7. Click **Run**.

Progress and results appear in the tool's messages. A run with about 13,000 customers usually finishes in under a minute, excluding publishing.

To plan only some branches, delete the other rows from the Branches table. The tool warns which Sales Offices were skipped.

---

## 5. Tool parameters

| Parameter | Required | Description |
|---|---|---|
| **Customers File (Excel / CSV)** | Yes | The customers sheet described in [section 3](#3-preparing-the-customers-sheet). |
| **Sheet Name** | No | The worksheet to read. The list is filled from the chosen workbook. Leave it empty to use the first sheet. |
| **Branches** | Yes | One row per Sales Office. Filled automatically from the sheet. All four columns are required; see the table below. |
| **Visit Days per Week** | Yes | `1`: one day a week (4 visits/month)<br>`2`: two days a week (8 visits/month)<br>`3`: three days a week (12 visits/month)<br>`6`: every day from Saturday to Thursday (24 visits/month) |
| **Output Folder** | Yes | Where the results are written. One subfolder per branch is created inside it. |
| **Previous Upload Sheet(s)** *(Update Existing Plan)* | No | One or more upload sheets produced earlier by this tool. When given, existing customers keep their days. See [section 8](#8-updating-an-existing-plan). |
| **Add PivotTable** | No | Default: on. Adds a PivotTable sheet to the upload file. Needs Microsoft Excel. |
| **Publish Dashboards to my Cloudflare account** | No | Default: off. Publishes one password-protected dashboard per branch. |
| **Cloudflare Account ID** *(Cloudflare)* | No | Only needed when your Cloudflare login has access to more than one account. |

The **Branches** table has four columns:

| Column | Description |
|---|---|
| **Sales Office** | Exactly as written in the sheet. Filled automatically. |
| **Dashboard Name** | Your own name for this plan, such as `Giza Bakery` or `Alex TetraPak`. It is used in folder and file names, the dashboard title, and the dashboard link.<br>It must contain English letters or numbers, and every branch must have a different name. |
| **Branch Latitude / Branch Longitude** | Location of the branch or warehouse, in decimal degrees. The day groups are ordered starting from the area closest to the branch. |

> **Tip – different channels, same branch:** give each channel its own Dashboard Name, for example `Maadi TetraPak` and `Maadi Bakery`. Their files, folders and dashboard links will never overwrite each other.

---

## 6. Outputs

For each branch the tool creates a folder named after the Dashboard Name and the frequency. For example, with Dashboard Name `Cairo TP` and 2 days/week:

```
<Output Folder>\
│  VisitPlanner_Log.csv                          run log (all runs, all branches)
└─ VisitPlan_Cairo_TP_2x\
   │  Customers_Visit_Days_Upload_Cairo_TP_2x.xlsx   upload sheet for the sales system
   │  Visit_Plan_Details_Cairo_TP_2x.xlsx            details + Data Quality report
   │  Dashboard_Link_Cairo_TP_2x.txt                 link and password (only when published)
   └─ VisitPlan.gdb                                  map layers
```

Running again with the same Dashboard Name and frequency replaces that branch's files.

### 6.1 Upload sheet – `Customers_Visit_Days_Upload_….xlsx`

| Sheet | Content |
|---|---|
| **Executive Summary** | One-page overview: number of routes and customers, monthly visits, and customers per day for every route. |
| **Sheet1** | **The sheet to upload to the system.** It has 17 columns:<br>`SOff.`, `Sales Office`, `Route ID`, `Route Name`, `Customer SAP Code`, `Customer Name`<br>`Saturday` … `Thursday`, `Friday` (`Yes` / `No` per day; Friday is always `No`)<br>`Every Week` (1), `Start Week` (1), `LATITUDE`, `LONGITUDE` |
| **Pivot** | PivotTable: customers per route per day. Only when *Add PivotTable* is on and Excel is installed. |

Rows keep the order of the input file within each route.

### 6.2 Details workbook – `Visit_Plan_Details_….xlsx`

| Sheet | Content |
|---|---|
| **Data Quality** | Summary counts and the full list of findings. See [section 7](#7-data-quality-report). |
| **Summary** | For each route: number of customers and customers per day (Saturday to Thursday). |
| **Visit Plan** | Every customer with Route, Group, Group Label (for example `Saturday + Tuesday`), Visit Seq (suggested visiting order within the day), coordinates and, in update mode, Plan Status (`Kept` / `New`). |
| **Excluded** | Customers left out because they have no usable location. |

### 6.3 Map layers

The layers are saved in `VisitPlan.gdb` and added to the current map:

- **Visits_<name>:** one point per customer, coloured by visit days.
- **Visits_<name>_Paths:** the suggested visiting path for each route and day group.

### 6.4 Dashboard (optional)

The dashboard is a web page, in Arabic, protected by a password. You can share it with supervisors and salesmen. It shows:

- The customers on a map, coloured by visit day, with the visiting paths and day labels.
- Filters by route and by day, plus a customer search.
- Balance indicators: customers per day for every route.
- Export of the visible customers to Excel, and of the map to PNG.
- Streets and satellite basemaps, and light / dark mode.

The link and password are shown at the end of the run and saved in `Dashboard_Link_….txt`.

---

## 7. Data Quality report

Review the **Data Quality** sheet before uploading. Each finding has a Severity, a Check name, the Route and Customer it concerns, and Details.

| Severity | Check | Meaning / what to do |
|---|---|---|
| Error | **Missing location** | No usable coordinates, so the customer is **not** in the plan. Fix the coordinates and run again. |
| Warning | **Duplicate row** | The customer is listed more than once on the same route. All copies got the same days. Remove the duplicates in the source if they are not intended. |
| Warning | **Far from route** | The customer is unusually far from the rest of its route: at least 15 km from the route centre and well outside the route's normal spread. Usually wrong coordinates or a customer on the wrong route. |
| Warning | **Unbalanced route** | *(Update mode)* The busiest and quietest days of a route differ by more than one customer, because existing customers were kept on their days. Run a full plan for the branch to rebalance. |
| Warning | **Different day pattern** | *(Update mode)* Customers whose previous days do not match the chosen frequency. They were placed again as new customers. |
| Info | **Customer on several routes** | The same customer code is on more than one route. It is planned on each route. |
| Info | **New customer** | *(Update mode)* Not in the previous plan. Added to the nearest suitable day group. |
| Info | **Removed customer** | *(Update mode)* In the previous plan but no longer in the sheet. Dropped from the plan. |
| OK | All checks passed | No issues found. |

---

## 8. Updating an existing plan

Use update mode when the plan is already running in the field and you only want to add new customers or remove closed ones, **without moving anyone who already has days**.

**How to use it**

1. Prepare the up-to-date customers sheet (same columns as always).
2. Under **Update Existing Plan**, add the **upload sheet(s)** produced by this tool last time (`Customers_Visit_Days_Upload_….xlsx`).
   - You can add several files, for example one per branch.
   - The tool reads `Sheet1` of each.
3. Choose the **same Visit Days per Week** as the previous plan.
4. Run.

**What happens**

| Customer | Result |
|---|---|
| In the previous plan **and** in the new sheet | **Kept** on exactly the same days. |
| Only in the new sheet | **New:** placed in the closest day group of its route. When there is a choice, the smaller groups are filled first to keep the days balanced. |
| Only in the previous plan | **Removed** from the plan and listed in Data Quality. |

- Customers are matched by `Route ID` + `Customer SAP Code`. A customer moved to another route is treated as removed from the old route and new on the new route.
- Because existing customers never move, a route can become unbalanced over time. Data Quality warns you when that happens. When convenient, run a **full plan** without previous files to rebalance everything.
- If most customers' previous days do not match the chosen frequency, the tool stops and asks you to check *Visit Days per Week*.
- In update mode, the Visit Plan sheet has a **Plan Status** column (`Kept` / `New`).

---

## 9. Publishing dashboards to Cloudflare

Dashboards are published to **your own** free Cloudflare account. Each person or company who uses the tool publishes to their own account. Nothing is published to the tool author's account, and the author has no access to your dashboards or data.

### 9.1 One-time setup

1. **Create a Cloudflare account:** sign up for free at <https://dash.cloudflare.com/sign-up> and verify your email.
2. **Choose your workers.dev subdomain:**
   1. In the Cloudflare dashboard, open **Workers & Pages** once.
   2. Accept the suggested subdomain, or pick your own, for example `mycompany`.
   3. Your dashboard links will look like `https://<dashboard-name>.mycompany.workers.dev`.
3. **Install Node.js (LTS)** from <https://nodejs.org>. If you installed it after running `Install.bat`, run **`Install.bat`** again.
4. **Sign in on this PC:**
   1. Double-click **`Login_Cloudflare.bat`**. A browser window opens.
   2. Sign in with **your** Cloudflare account and click **Allow**.
   3. The window then shows the account you are signed in with.

   The sign-in is saved on this PC, so you only repeat it if you sign out or use another PC.

### 9.2 Publishing

1. Tick **Publish Dashboards to my Cloudflare account** and run the tool.
2. For each branch, the tool:
   - checks that you are signed in;
   - publishes the dashboard as a Cloudflare Worker named after the **Dashboard Name**;
   - creates a **new random password** and stores it securely in your Cloudflare account, as an encrypted Worker secret.
3. The **link** and **password** are printed in the messages and saved in `Dashboard_Link_….txt` in the branch folder. Share them with the people who should see the plan.

### 9.3 Good to know

- **Publishing again with the same Dashboard Name updates the same link** with the new plan, and creates a **new password**. The old password stops working.
- Visitors enter the password once per browser. They stay signed in for 30 days, or until the password changes.
- The tool **never overwrites** a Worker on your account that it did not create. If the name is already used by something else, choose another Dashboard Name.
- **Several Cloudflare accounts:**
  1. If your login has access to more than one account, the tool lists their IDs.
  2. Copy the one you want into **Cloudflare Account ID**. You can also find it in the Cloudflare dashboard, on the account home page.
- **Removing a dashboard:** in the Cloudflare dashboard, open **Workers & Pages**, select the Worker, then **Settings > Delete**.
- Cloudflare's free plan is enough for typical use.

---

## 10. How the distribution works

For each route, separately:

1. **Day groups.** The number of groups is `6 ÷ visit days per week`. Each group has a fixed day pattern:

   | Visit days / week | Groups | Day patterns |
   |---|---|---|
   | 1 | 6 | Saturday · Sunday · Monday · Tuesday · Wednesday · Thursday |
   | 2 | 3 | Saturday + Tuesday · Sunday + Wednesday · Monday + Thursday |
   | 3 | 2 | Saturday + Monday + Wednesday · Sunday + Tuesday + Thursday |
   | 6 | 1 | Every day, Saturday to Thursday |

2. **Balanced geographic clustering.** The customers are split into compact geographic clusters of equal size: group sizes differ by at most one customer. Nearby customers end up in the same cluster.
3. **Day order.** The clusters are ordered as a path that starts near the branch location. Neighbouring areas therefore get consecutive days.
4. **Visiting order.** Inside each cluster, a suggested visiting sequence is built from the branch: nearest neighbour, then improved with 2-opt. It appears as **Visit Seq** and as the paths on the map.

Result: in a full plan, the difference between the busiest and the quietest day of any route is **at most one customer**.

---

## 11. How it works inside

### 11.1 Workflow

```mermaid
flowchart TD
    A[Customers sheet<br/>Excel / CSV] --> B[Read and validate<br/>columns, coordinates, branches]
    B --> C{Previous upload<br/>sheet given?}
    C -- No --> D[Full plan:<br/>balanced clustering per route]
    C -- Yes --> E[Update mode:<br/>keep existing days,<br/>place new customers]
    D --> F[Order day groups from the branch<br/>and sequence visits nearest neighbour + 2-opt]
    E --> F
    F --> G[Data Quality checks]
    G --> H[Excel outputs<br/>upload sheet, Executive Summary,<br/>PivotTable, details workbook]
    G --> I[ArcGIS layers<br/>points + paths in a file geodatabase]
    G --> J{Publish?}
    J -- Yes --> K[Build plan.json + prebuilt dashboard<br/>deploy with Wrangler to the user's Cloudflare<br/>set a new password as a Worker secret]
    H --> L[Run log CSV]
    I --> L
    K --> L
```

Each Sales Office in the Branches table goes through this flow separately, so every branch gets its own outputs and its own dashboard.

### 11.2 Components

| Component | What it does |
|---|---|
| **Toolbox** (`VisitPlanner.pyt`) | The ArcGIS Pro tool dialog. It fills the Branches table and validates the inputs before running. Distributed encrypted. |
| **Planning engine** | Reads the sheet, excludes customers without a location, and builds the balanced day groups per route. Also handles update mode, visit sequencing and statistics. |
| **Data Quality module** | Finds missing locations, duplicates, far-away customers, multi-route customers, and update-mode changes. |
| **Excel writer** | Writes the 17-column upload sheet, the Executive Summary, the details workbook and its formatting. Builds the PivotTable through Excel automation. |
| **GIS writer** | Creates point and path feature classes and adds them to the map with day colours. |
| **Publisher** | Packages the prebuilt dashboard with the branch's data and deploys it with Cloudflare Wrangler. Sets the password, and refuses to overwrite Workers it did not create. |
| **Web dashboard** | Single-page map application, prebuilt and minified. Reads its data from the protected `data/plan.json`. |
| **Password gate** | A Cloudflare Worker that runs before every request. It checks a signed, HTTP-only cookie (HMAC-SHA-256 of the password) and serves the dashboard only after login. |

### 11.3 Technology

| Layer | Technology |
|---|---|
| Desktop platform | **ArcGIS Pro 3.x** Python toolbox (`.pyt`), **ArcPy** for geodatabase, feature classes and map layers |
| Language & runtime | **Python 3** (ArcGIS Pro's `arcgispro-py3` environment). No extra packages are installed. |
| Data processing | **pandas**, **NumPy** |
| Optimisation | **SciPy**: `linear_sum_assignment` (Hungarian algorithm) for capacity-balanced k-means, and for placing new customers in update mode |
| Routing heuristics | Nearest-neighbour construction + **2-opt** improvement for visit sequence; permutation search for day-group order from the branch |
| Excel | **openpyxl** (workbooks, styling, Executive Summary) and **Microsoft Excel COM automation** via PowerShell (PivotTable) |
| Web dashboard | **React 19**, **TypeScript**, **Vite**, **MapLibre GL JS** (vector map, Streets / Imagery basemaps), **ExcelJS** (export from the browser) |
| Hosting | **Cloudflare Workers** with static assets on `workers.dev`, deployed by **Wrangler** (Node.js). The password is stored as a Worker secret. |
| Security | Encrypted Python toolbox (ArcPy `EncryptPYT`), HMAC-signed session cookie, `noindex` and `no-store` headers on every response |

### 11.4 Coordinates and distances

- Latitude and longitude are projected to a local plane in kilometres, using an equirectangular projection around the data's median latitude.
- Clustering and sequencing use straight-line distance on that plane. It is accurate for city-scale routes and needs no road network or internet.

---

## 12. Run log and version

- The tool version is shown at the start of every run, in the Executive Summary footer, and in `VERSION.txt`.
- Every run adds one line per branch to **`VisitPlanner_Log.csv`** in the Output Folder. Each line records:
  - date and time, Windows user, tool version and input file;
  - Sales Office, Dashboard Name, visit days per week and mode (Full plan / Update);
  - counts: routes, customers, excluded, new, removed;
  - largest day difference, and Data Quality errors and warnings;
  - dashboard link and output folder.

  The password is never written to the log.

---

## 13. Troubleshooting

| Problem | Solution |
|---|---|
| The toolbox shows a red **!** or does not open | Right-click **VisitPlanner.pyt > Refresh Python Toolbox Access Permission** and allow it. See [section 2](#2-installation). |
| *Missing column(s) in the sheet* | Rename your columns exactly as in [section 3](#3-preparing-the-customers-sheet). Check the chosen Sheet Name. |
| *enter the branch latitude and longitude* | Every row in the Branches table needs a valid latitude (−90 to 90) and longitude (−180 to 180) in decimal degrees. |
| *Dashboard Name must contain English letters or numbers* | Use English letters / numbers. Arabic-only names cannot be used in links. |
| *Each branch needs a different Dashboard Name* | Two rows produce the same link name. Make them different. |
| Many customers in **Excluded** | Their coordinates are empty or zero. Fix them in the source data. |
| *Upload sheet is ready without the PivotTable* | Excel is not installed, or it was busy. The upload sheet is complete; only the Pivot sheet is missing. Close Excel and run again if you need it. |
| *Node.js is not installed* | Install Node.js LTS, then run `Install.bat` again. |
| *The Cloudflare publisher is not installed* | Run `Install.bat` (with an internet connection). |
| *This PC is not signed in to Cloudflare* | Run `Login_Cloudflare.bat` and sign in with your account. |
| *Your Cloudflare account has no workers.dev subdomain yet* | Open **Workers & Pages** in the Cloudflare dashboard once and choose a subdomain. |
| *Your Cloudflare login has more than one account* | Fill in **Cloudflare Account ID**. See [section 9.3](#93-good-to-know). |
| *A Worker named '…' already exists … not created by Visit Planner* | Choose another Dashboard Name. |
| A new dashboard link does not open yet | New workers.dev links can take a minute or two to become reachable. Try again shortly. |
| *different visit frequency* in update mode | The previous upload sheet was made with another number of visit days per week. Choose the same frequency, or run a full plan. |

---

## 14. Privacy and security

- The tool runs locally on your PC. Customer data is read from your file and written only to your Output Folder.
- Customer data leaves your PC only when you tick **Publish**. It then goes **only to your own Cloudflare account**.
- Every dashboard page and its data file are behind the password. They are not indexed by search engines.
- The password is stored as an encrypted secret in your Cloudflare account and in the local `Dashboard_Link_….txt` file. Keep that file private, and share passwords only with the people who need them.
- The tool contains no Cloudflare keys or tokens. Publishing uses the sign-in you made with `Login_Cloudflare.bat` on your own PC.
- The temporary copy of the data used for publishing is deleted after each publish.

---

## 15. Credits

Developed by **Ahmed Laban**, GIS Developer · 01129332652

Visit Planner v1.0.0. The tool is distributed for use only; its code is encrypted and may not be modified or redistributed without permission.
