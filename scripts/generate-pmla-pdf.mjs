import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const logoPath = path.join(process.cwd(), "public", "logo.png");
const logoBase64 = fs.readFileSync(logoPath).toString("base64");
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Anti-Money Laundering (PMLA) Policy — Aionion Investment Managers LLP</title>
<style>
  @page { size: A4; margin: 28mm 16mm 22mm 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", Arial, Helvetica, sans-serif;
    color: #14223b;
    font-size: 9.8pt;
    line-height: 1.55;
    margin: 0;
    padding: 0;
  }
  .cover { page-break-after: always; }
  .eyebrow {
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #725010;
    margin: 6px 0 8px 0;
  }
  h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 23pt;
    font-weight: normal;
    line-height: 1.18;
    color: #14223b;
    margin: 0 0 12px 0;
  }
  .subtitle {
    font-size: 10.2pt;
    color: #3c4a63;
    margin: 0 0 22px 0;
  }
  h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 13pt;
    font-weight: normal;
    color: #14223b;
    border-bottom: 1.5px solid #e6e0d4;
    padding-bottom: 4px;
    margin: 18px 0 8px 0;
    page-break-after: avoid;
  }
  h2 .num {
    color: #725010;
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 9.5pt;
    font-weight: 700;
    margin-right: 6px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 18px 0;
    font-size: 8.8pt;
  }
  th {
    background: #14223b;
    color: #faf8f3;
    text-align: left;
    padding: 8px 10px;
    font-size: 7.6pt;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  td {
    border: 1px solid #d8d0c0;
    padding: 7px 10px;
    vertical-align: top;
    color: #1e2d47;
  }
  tr:nth-child(even) td { background: #faf8f3; }
  p { margin: 0 0 8px 0; }
  ul { margin: 4px 0 10px 0; padding-left: 18px; }
  li { margin-bottom: 4px; }
  .note {
    background: #f3efe6;
    border-left: 3px solid #c2974c;
    padding: 10px 14px;
    font-size: 8.8pt;
    color: #3c4a63;
    margin-top: 14px;
  }
</style>
</head>
<body>
  <div class="cover">
    <p class="eyebrow">Regulatory Policy Document</p>
    <h1>Policies and Procedures for Prevention of Money Laundering (PMLA Policy)</h1>
    <p class="subtitle">
      Adopted in accordance with the Prevention of Money Laundering Act, 2002 (PMLA), the PML Rules, 2005,
      and applicable guidelines/circulars issued by SEBI and FIU-IND for
      <strong>Aionion Multi Strategy Fund</strong> (Category II Alternative Investment Fund).
    </p>

    <table>
      <thead>
        <tr>
          <th style="width: 35%;">Field</th>
          <th style="width: 65%;">Detail</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Investment Manager &amp; Sponsor</strong></td><td>Aionion Investment Managers LLP</td></tr>
        <tr><td><strong>SEBI Registered AIF</strong></td><td>Aionion Multi Strategy Fund (Category II)</td></tr>
        <tr><td><strong>SEBI Registration No.</strong></td><td>IN/AIF2/26-27/2336</td></tr>
        <tr><td><strong>Scheme</strong></td><td>Aionion Debt Fund 1 (Scheme-I)</td></tr>
        <tr><td><strong>Principal Officer</strong></td><td>Mr. Anish Gupta</td></tr>
        <tr><td><strong>Designated Director</strong></td><td>Mr. Anish Gupta</td></tr>
        <tr><td><strong>Compliance Contact</strong></td><td>anish@aionioncapital.com &middot; +91 98840 11310</td></tr>
        <tr><td><strong>Principal Place of Address</strong></td><td>4th Floor, Old Door 39/7 &amp; 39/8, New Door 20/7 &amp; 20/8, Oliver Road, Mylapore, Chennai 600004, Tamil Nadu, India</td></tr>
      </tbody>
    </table>

    <h2>Document Version Control</h2>
    <table>
      <thead>
        <tr>
          <th>Version</th>
          <th>Date</th>
          <th>Prepared By</th>
          <th>Approved By</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1.0</td>
          <td>December 2026</td>
          <td>Compliance Officer</td>
          <td>Designated Partners, Aionion Investment Managers LLP</td>
          <td>Initial adoption for Aionion Multi Strategy Fund (Category II AIF)</td>
        </tr>
      </tbody>
    </table>

    <div class="note">
      <strong>Document Definition:</strong> This Policy establishes the framework adopted by
      <strong>Aionion Investment Managers LLP</strong> to prevent, detect, monitor, and report activities
      related to money laundering, terrorist financing, and other suspicious financial transactions in
      compliance with the PMLA, 2002 and SEBI (Alternative Investment Funds) Regulations, 2012.
    </div>
  </div>

  <h2><span class="num">01</span>Policy Statement &amp; Objective</h2>
  <p>
    It is the policy of <strong>Aionion Investment Managers LLP</strong> (the &ldquo;Investment Manager&rdquo;)
    to prohibit and actively prevent money laundering and any activity that facilitates money laundering,
    terrorist financing, or other criminal activities in connection with <strong>Aionion Multi Strategy Fund</strong>
    and its schemes (including <strong>Aionion Debt Fund 1 (Scheme-I)</strong>).
  </p>

  <h2><span class="num">02</span>Principal Officer &amp; Designated Director</h2>
  <ul>
    <li><strong>Principal Officer:</strong> <strong>Mr. Anish Gupta</strong> is designated as the Principal Officer responsible for overseeing the AML/CFT program, monitoring compliance, record maintenance, employee training, and filing necessary reports with FIU-IND.</li>
    <li><strong>Designated Director:</strong> <strong>Mr. Anish Gupta</strong> is appointed as the Designated Director under Rule 2(ba) of the PML Rules to ensure overall compliance under Chapter IV of the PMLA, 2002.</li>
    <li><strong>Contact:</strong> anish@aionioncapital.com | +91 98840 11310</li>
  </ul>

  <h2><span class="num">03</span>Customer Due Diligence (CDD) &amp; KYC Standards</h2>
  <p>Before onboarding any investor into a scheme of Aionion Multi Strategy Fund, the Investment Manager shall:</p>
  <ul>
    <li>Screen the proposed investor and beneficial owners against UNSCR sanctions lists, SEBI debarment orders, and FIU-IND advisories.</li>
    <li>Collect mandatory <strong>PAN</strong> and a certified copy of an <strong>Officially Valid Document (OVD)</strong> (Passport, Driving License, Aadhaar proof, Voter ID, NREGA job card, or NPR letter).</li>
    <li>Identify and verify <strong>Beneficial Owners (BOs)</strong> for all non-individual investors.</li>
    <li>Classify investors into <strong>Low, Medium, or High</strong> risk categories and conduct ongoing due diligence.</li>
  </ul>

  <h2><span class="num">04</span>Client Identification &amp; Verification Documents</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Constitution</th>
        <th style="width: 28%;">Proof of Identity</th>
        <th style="width: 25%;">Proof of Address</th>
        <th style="width: 25%;">Additional Documents</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Individual</strong></td>
        <td>PAN Card &amp; OVD</td>
        <td>Bank Statement, Passport, Aadhaar, Driving License, Utility Bill</td>
        <td>Photograph, source of funds declaration, FATCA/CRS</td>
      </tr>
      <tr>
        <td><strong>Company</strong></td>
        <td>PAN Card, COI, MOA &amp; AOA</td>
        <td>Registered/Communication address proof</td>
        <td>Board Resolution, KYC of Directors, Authorised Signatories &amp; BOs</td>
      </tr>
      <tr>
        <td><strong>Partnership Firm / LLP</strong></td>
        <td>PAN Card, Registration Certificate, Partnership / LLP Deed</td>
        <td>Principal place of business proof</td>
        <td>Authorisation letter, KYC of Partners &amp; BOs</td>
      </tr>
      <tr>
        <td><strong>Trust</strong></td>
        <td>PAN Card, Registration Certificate, Trust Deed</td>
        <td>Trust office address proof</td>
        <td>Trust Resolution, KYC of Trustees, Settlors &amp; BOs</td>
      </tr>
      <tr>
        <td><strong>AOP / BOI</strong></td>
        <td>PAN Card, Legal existence documents</td>
        <td>Registered/Office address proof</td>
        <td>Managing body resolution, KYC of authorised persons &amp; BOs</td>
      </tr>
    </tbody>
  </table>

  <h2><span class="num">05</span>Politically Exposed Persons (PEP) &amp; Enhanced Due Diligence</h2>
  <p>
    Enhanced Due Diligence (EDD) applies to PEPs, their family members, close associates, and high-risk
    clients. Onboarding requires prior approval of Designated Partners / senior management and verification
    of the source of funds/wealth.
  </p>

  <h2><span class="num">06</span>Record Keeping &amp; Retention</h2>
  <p>
    All investor identification records, KYC documents, transaction records, and internal review notes
    shall be maintained securely for at least <strong>eight (8) years</strong> from cessation of the
    investor relationship or completion of the transaction.
  </p>

  <h2><span class="num">07</span>Transaction Monitoring &amp; Reporting to FIU-IND</h2>
  <ul>
    <li>Contributions are accepted only through legitimate banking channels (no cash contributions).</li>
    <li>Suspicious transactions are reported via <strong>Suspicious Transaction Report (STR)</strong> to FIU-IND within statutory timelines.</li>
    <li><strong>Tipping-off prohibition:</strong> Strict confidentiality is maintained regarding any STR or internal investigation.</li>
  </ul>

  <h2><span class="num">08</span>Employee Training, Review &amp; Governance</h2>
  <p>
    Relevant personnel receive periodic AML/CFT awareness training. This Policy is reviewed periodically
    by the Compliance Officer and updated whenever PMLA, PML Rules, or SEBI/FIU-IND circulars change.
  </p>

  <div class="note">
    <strong>Grievance &amp; Compliance Contact:</strong> Principal Officer, Designated Director &amp; Compliance Officer:
    Mr. Anish Gupta &middot; Aionion Investment Managers LLP, 4th Floor, Old Door 39/7 &amp; 39/8, New Door 20/7 &amp; 20/8,
    Oliver Road, Mylapore, Chennai 600004, Tamil Nadu, India &middot; +91 98840 11310 &middot; anish@aionioncapital.com
  </div>
</body>
</html>`;

async function main() {
  const outDir = path.join(process.cwd(), "public", "disclosures");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "aionion-pmla-policy.pdf");

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.pdf({
    path: outPath,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `
      <div style="width:100%;font-family:Arial,Helvetica,sans-serif;padding:0;margin:0;-webkit-print-color-adjust:exact;">
        <div style="display:flex;align-items:center;justify-content:space-between;width:100%;padding:0;">
          <div style="background:#14223b;height:28px;width:36%;"></div>
          <img src="${logoDataUri}" style="height:28px;width:auto;margin:0 10px;" />
          <div style="background:#c2974c;height:28px;width:36%;"></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px;padding:0 16mm;">
          <div style="height:2px;background:#c2974c;flex:1;"></div>
          <span style="font-size:8.5pt;font-weight:700;letter-spacing:0.08em;color:#9a7228;white-space:nowrap;">AIONION INVESTMENT MANAGERS LLP</span>
          <div style="height:2px;background:#c2974c;flex:1;"></div>
        </div>
      </div>`,
    footerTemplate: `
      <div style="width:100%;font-family:Arial,Helvetica,sans-serif;padding:0;margin:0;-webkit-print-color-adjust:exact;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:0 14mm 4px 14mm;font-size:6.2pt;color:#14223b;">
          <span style="font-weight:700;">4th FLOOR, SRESHTA PINNACLE, OLD No. 39/7 &amp; 39/8, NEW No. 20/7 &amp; 20/8, MUSIRI SUBRAMANIAM SALAI, MYLAPORE, CHENNAI - 600 004</span>
          <span style="color:#6b7384;white-space:nowrap;margin-left:8px;">Page <span class="pageNumber"></span> / <span class="totalPages"></span></span>
        </div>
        <div style="display:flex;width:100%;height:14px;">
          <div style="background:#2d2d2d;width:72%;"></div>
          <div style="background:#c2974c;width:28%;"></div>
        </div>
      </div>`,
    margin: { top: "28mm", right: "16mm", bottom: "20mm", left: "16mm" },
  });
  await browser.close();

  console.log(`Generated ${outPath} (${fs.statSync(outPath).size} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
