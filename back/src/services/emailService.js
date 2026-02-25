import { ALL } from 'dns';
import { exit } from 'process';
import { Resend } from 'resend';
import { success } from 'zod';

const providerUnavailable = (details) => ({
  code: 'EMAIL_PROVIDER_UNAVAILABLE',
  message: 'Email provider is unavailable.',
  details: String(details || 'unknown error'),
});

const toResultError = (error) => {
  if (!error) return providerUnavailable('unknown error');
  if (typeof error === 'string') return providerUnavailable(error);
  if (error.code && error.message) return error;
  return providerUnavailable(error.message || String(error));
};

let resendClientPromise = null;
let segmentWarningLogged = false;

const getResendApiKey = () => String(process.env.RESEND_API_KEY || '').trim();

const getDefaultSegmentId = () => {
  const segmentId = String(process.env.RESEND_SEGMENT_ID || '').trim();
  // console.log(segmentId)
  if (!segmentId && !segmentWarningLogged) {
    console.warn('[email] RESEND_SEGMENT_ID missing in environment, contact sync and broadcasts are limited.');
    segmentWarningLogged = true;
  }
  return segmentId || null;
};

const getResendClient = async () => {
  const apiKey = getResendApiKey();
  // //log 2
  // console.log(apiKey)

  if (!apiKey) {
    throw providerUnavailable('RESEND_API_KEY missing in environment.');
  }

  if (!resendClientPromise) {
    resendClientPromise = Promise.resolve(new Resend(apiKey));
  }
  //log 3
  // console.log(resendClientPromise)
  return resendClientPromise;
};

// Sends a transactional email through Resend.
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const resend = await getResendClient();
    const response = await resend.emails.send({
      from: 'Mars.AI <billy@whiletrue.fr>',
      to,
      subject,
      html,
    });

    if (response?.error) {
      return { success: false, error: toResultError(response.error) };
    }

    return { success: true, data: response?.data ?? response };
  } catch (error) {
    console.error('[email] Error sending email:', error);
    return { success: false, error: toResultError(error) };
  }
};

// Adds a global Resend contact and attaches it to a segment.
export const addContact = async ({ email, firstName, lastName, segmentId }) => {
  try {
    const resend = await getResendClient();
    const sid = String(segmentId || getDefaultSegmentId() || '').trim() || null;

    const response = await resend.contacts.create({
      email,
      firstName,
      lastName,
      unsubscribed: false,
      ...(sid ? { segments: [{ id: sid }] } : {}),
    });

    if (response?.error) {
      return { success: false, error: toResultError(response.error) };
    }

    return { success: true, data: response?.data ?? response };
  } catch (error) {
    console.error('[email] Error adding contact:', error);
    return { success: false, error: toResultError(error) };
  }
};

export const getContacts = async ({ segmentId }) => {
  try {
    const resend = await getResendClient();
    const contactId  = await resend.contacts.get({ email: ALL })
    const sid = String(segmentId || getDefaultSegmentId() || '').trim() || null;

    const response = await resend.contacts.segments.add({
      contactId : contactId,
      segmentId : sid,
    });
    
    if (response?.error) {
      return { success: false, error: toResultError(response.error) };
    }

    return { success: true, data: response?.data ?? response};
  } catch (error) {
    console.error(error)
  }
}


// Creates and sends a newsletter broadcast to a segment.
export const sendBroadcast = async ({ subject, html, name, segmentId }) => {
  try {
    const resend = await getResendClient();
    //log 4
    // console.log(resend);
    const sid = getDefaultSegmentId();
    // console.log(sid)

    if (!sid) {
      return {
        success: false,
        error: {
          code: 'EMAIL_SEGMENT_ID_MISSING',
          message: 'RESEND_SEGMENT_ID is required to send a broadcast.',
          details: 'Set RESEND_SEGMENT_ID in environment or pass segmentId.',
        },
      };
    }
        const createResponse = await resend.broadcasts.create({
            segmentId,
            from: 'Mars.AI <billy@whiletrue.fr>',
            subject,
            html,
            name,
        });
    // const createResponse = await resend.broadcasts.create({
    //   segmentId: sid,
    //   from: 'Mars.AI <billy@whiletrue.fr>',
    //   subject,
    //   html,
    //   name,
    // });

    if (createResponse?.error) {
      console.log("Erreur createResponse")
      console.log(createResponse)
      
      return { success: false, error: toResultError(createResponse.error) };
    }
    
    const broadcastId = createResponse?.data?.id;
    if (!broadcastId) {
      console.log("Erreur  ,issing borqdcqst id")
      return {
        success: false,
        error: providerUnavailable('Missing broadcast id in provider response'),
      };
    }
    
    const sendResponse = await resend.broadcasts.send(broadcastId);
    if (sendResponse?.error) {
      console.log("Erreur sendResponse")
      return { success: false, error: toResultError(sendResponse.error) };
    }

    return { success: true, data: sendResponse?.data ?? sendResponse };
  } catch (error) {
    console.error('[email] Error handling broadcast:', error);
    return { success: false, error: toResultError(error) };
  }
};
