import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { signToken, setAuthCookie } from "../utils/token.js";

// POST /api/auth/google   body: { credential }  (Google Identity Services ka ID token)
// - Token Google se verify hota hai (signature + audience = apna Client ID + expiry).
// - Sirf Google-verified email wale accounts chalte hain.
// - Email ka account hai to login, nahi hai to naya user (role hamesha default "user"; admin Google se nahi banta).
let client;
export async function googleLogin(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new AppError("Google login abhi set nahi hai", 503);

  const credential = req.body?.credential;
  if (typeof credential !== "string" || credential.length < 20 || credential.length > 4096) {
    throw new AppError("Google token galat hai", 400);
  }

  let payload;
  try {
    client ||= new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw new AppError("Google login verify nahi ho paya, dobara try karo", 401);
  }
  if (!payload?.email || payload.email_verified !== true) {
    throw new AppError("Aapka Google email verified nahi hai", 401);
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    const name = (payload.name || email.split("@")[0]).trim().slice(0, 60);
    // Password field required ho sakti hai, isliye lamba random password (koi use nahi kar sakta;
    // user chahe to "Forgot password" se apna password set kar sakta hai)
    user = await User.create({ name: name.length >= 2 ? name : `${name} User`, email, password: crypto.randomBytes(32).toString("hex") });
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);
  res.status(200).json({ success: true, token, user });
}
