import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import logger from '../utils/logger.js';

const router = express.Router();
const googleClient = new OAuth2Client();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '108260889900-hlch8lj2qlsjdfr40slqthhtni9218v8.apps.googleusercontent.com';
const APP_URL = process.env.APP_URL || 'http://localhost:5173';
const API_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
const githubCallbackUrl = process.env.GITHUB_CALLBACK_URL || `${API_URL}/api/auth/github/callback`;

const oauthStateCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};

// Helper to create the persistent 30-day cookie
const createSendToken = (user, statusCode, res) => {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    res.cookie('jwt', token, {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 Days Persistent Login
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });

    user.password = undefined;
    res.status(statusCode).json({ success: true, data: user });
};

const createLoginCookie = (user, res) => {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.cookie('jwt', token, {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });
};

const buildAvatarUrl = (name, fallbackColor = 'ea580c') => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'OmniRead User')}&background=${fallbackColor}&color=fff`;
};

const attachProvider = (user, provider, providerId) => {
    const hasProvider = user.providerAccounts?.some(account => (
        account.provider === provider && account.providerId === providerId
    ));

    if (!hasProvider) {
        user.providerAccounts = [...(user.providerAccounts || []), { provider, providerId }];
    }

    if (!user.authProvider || user.authProvider === 'local') {
        user.authProvider = user.authProvider || provider;
    }
};

const findOrCreateSocialUser = async ({ provider, providerId, email, name, photo }) => {
    const normalizedEmail = email?.toLowerCase().trim();
    if (!providerId || !normalizedEmail) {
        const error = new Error('The provider did not return a verified identity.');
        error.statusCode = 400;
        throw error;
    }

    let user = await User.findOne({
        $or: [
            { email: normalizedEmail },
            { providerAccounts: { $elemMatch: { provider, providerId } } }
        ]
    });

    if (!user) {
        user = await User.create({
            name: name || normalizedEmail.split('@')[0],
            email: normalizedEmail,
            photo: photo || buildAvatarUrl(name || normalizedEmail),
            authProvider: provider,
            providerAccounts: [{ provider, providerId }]
        });
        return user;
    }

    attachProvider(user, provider, providerId);
    if ((!user.photo || user.photo === 'default') && photo) user.photo = photo;
    if (!user.name && name) user.name = name;

    await user.save({ validateBeforeSave: false });
    return user;
};

const redirectToLoginResult = (res, params) => {
    const query = new URLSearchParams(params).toString();
    res.redirect(`${APP_URL}/auth/callback?${query}`);
};

router.get('/auth/config', (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            googleClientId: GOOGLE_CLIENT_ID,
            githubEnabled: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)
        }
    });
});

// 1. SIGNUP
// 1. SIGNUP
router.post('/signup', async (req, res) => {
    try {
        const newUser = await User.create({
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.body.name)}&background=ea580c&color=fff`
        });
        createSendToken(newUser, 201, res);
    } catch (err) {
        // UNMASK THE ERROR: Print it to the backend terminal
        console.error("🚨 SIGNUP ERROR DETECTED:", err);
        
        // Send the exact database error message to the React frontend
        res.status(400).json({ success: false, message: err.message });
    }
});

// 2. LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');

        if (!user || !user.password || !(await user.correctPassword(password, user.password))) {
            return res.status(401).json({ success: false, message: "Incorrect email or password" });
        }
        createSendToken(user, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// 3. GOOGLE LOGIN
router.post('/google-auth', async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) return res.status(400).json({ success: false, message: 'Missing Google credential.' });

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();

        if (!payload?.email_verified) {
            return res.status(401).json({ success: false, message: 'Google email is not verified.' });
        }

        const user = await findOrCreateSocialUser({
            provider: 'google',
            providerId: payload.sub,
            email: payload.email,
            name: payload.name,
            photo: payload.picture
        });

        createSendToken(user, 200, res);
    } catch (err) {
        logger.error('google auth failed', { error: err });
        res.status(err.statusCode || 401).json({ success: false, message: 'Google sign-in failed. Please try again.' });
    }
});

// 4. GITHUB LOGIN
router.get('/auth/github/start', (req, res) => {
    if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
        return redirectToLoginResult(res, {
            provider: 'github',
            success: 'false',
            message: 'GitHub sign-in is not configured on this server.'
        });
    }

    const state = crypto.randomBytes(24).toString('hex');
    res.cookie('github_oauth_state', state, {
        ...oauthStateCookieOptions,
        maxAge: 10 * 60 * 1000
    });

    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID,
        redirect_uri: githubCallbackUrl,
        scope: 'read:user user:email',
        state,
        allow_signup: 'true'
    });

    res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

router.get('/auth/github/callback', async (req, res) => {
    try {
        const { code, state, error, error_description } = req.query;
        const savedState = req.cookies.github_oauth_state;
        res.clearCookie('github_oauth_state', oauthStateCookieOptions);

        if (error) {
            return redirectToLoginResult(res, {
                provider: 'github',
                success: 'false',
                message: error_description || error
            });
        }

        if (!code || !state || !savedState || state !== savedState) {
            return redirectToLoginResult(res, {
                provider: 'github',
                success: 'false',
                message: 'GitHub sign-in session expired. Please try again.'
            });
        }

        const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: githubCallbackUrl
            })
        });
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
            return redirectToLoginResult(res, {
                provider: 'github',
                success: 'false',
                message: tokenData.error_description || 'GitHub token exchange failed.'
            });
        }

        const profileResponse = await fetch('https://api.github.com/user', {
            headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
                Accept: 'application/vnd.github+json',
                'User-Agent': 'OmniRead'
            }
        });
        const profile = await profileResponse.json();

        if (!profileResponse.ok || !profile.id) {
            return redirectToLoginResult(res, {
                provider: 'github',
                success: 'false',
                message: 'Unable to read GitHub profile.'
            });
        }

        let email = profile.email;
        if (!email) {
            const emailsResponse = await fetch('https://api.github.com/user/emails', {
                headers: {
                    Authorization: `Bearer ${tokenData.access_token}`,
                    Accept: 'application/vnd.github+json',
                    'User-Agent': 'OmniRead'
                }
            });
            const emails = emailsResponse.ok ? await emailsResponse.json() : [];
            const primaryEmail = emails.find(item => item.primary && item.verified) || emails.find(item => item.verified);
            email = primaryEmail?.email;
        }

        if (!email) {
            email = `${profile.login}-${profile.id}@users.noreply.github.com`;
        }

        const user = await findOrCreateSocialUser({
            provider: 'github',
            providerId: String(profile.id),
            email,
            name: profile.name || profile.login,
            photo: profile.avatar_url
        });

        createLoginCookie(user, res);
        redirectToLoginResult(res, { provider: 'github', success: 'true' });
    } catch (err) {
        logger.error('github auth failed', { error: err });
        redirectToLoginResult(res, {
            provider: 'github',
            success: 'false',
            message: 'GitHub sign-in failed. Please try again.'
        });
    }
});

// 5. CHECK SESSION (Used by React AuthContext to auto-login)
router.get('/me', async (req, res) => {
    try {
        const token = req.cookies.jwt;
        if (!token) return res.status(401).json({ success: false, message: "Not logged in" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        
        if (!user) return res.status(404).json({ success: false });
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(401).json({ success: false, message: "Session expired" });
    }
});

// 4. LOGOUT
router.post('/logout', (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });
    res.status(200).json({ success: true });
});

// 5. FORGOT PASSWORD (OTP)
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp-relay.brevo.com",
    port: process.env.EMAIL_PORT || 587,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    family: 4
});

router.post('/forgot-password', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email.toLowerCase().trim() });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const otp = crypto.randomInt(100000, 999999).toString();
        user.otp = otp;
        user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save({ validateBeforeSave: false });

        await transporter.sendMail({
            from: `"OmniRead Security" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "OmniRead Password Reset Cipher",
            text: `Your Verification Code is: ${otp}\n\nThis code expires in 10 minutes.`
        });

        res.status(200).json({ success: true, message: "OTP sent" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error sending email" });
    }
});

// 6. RESET PASSWORD
router.post('/reset-password', async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await User.findOne({ email: email.toLowerCase().trim(), otp, otpExpires: { $gt: Date.now() } });
        
        if (!user) return res.status(400).json({ success: false, message: "Invalid or expired OTP" });

        user.password = newPassword;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        createSendToken(user, 200, res); // Auto-login after reset
    } catch (err) {
        res.status(500).json({ success: false, message: "Reset failed" });
    }
});

export default router;
