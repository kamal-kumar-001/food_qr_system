import type { NextApiRequest, NextApiResponse } from "next";

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyCpfBfERQGsRDtA2FBVQthrQ26qqf6aIO7WdUdDb-W0HIVtISbwnQ2Qnpv_cWdci3l/exec";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  const guestId = String(req.body.guestId || "").trim();
  const meal = String(req.body.meal || "").trim();
  const volunteer = String(req.body.volunteer || "").trim();

  if (!volunteer) {
    return res.status(400).json({ success: false, message: "Volunteer is required." });
  }

  if (!guestId) {
    return res.status(400).json({ success: false, message: "Invalid QR code." });
  }

  try {
    const googleResponse = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guestId, meal, volunteer }),
    });

    const text = await googleResponse.text();
    let data: any;

    try {
      data = JSON.parse(text);
    } catch {
      data = { success: googleResponse.ok, message: text || "Invalid validation response." };
    }

    if (!googleResponse.ok) {
      return res.status(502).json({
        success: false,
        message: data?.message || "Validation service returned an error.",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({ success: false, message: "Unable to reach validation service." });
  }
}
