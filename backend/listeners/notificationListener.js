const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

const simulateSmsNotification = (payload) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (!payload || !payload.trackingId) {
          throw new Error('Missing parcel payload for notification');
        }
        resolve();
      } catch (err) {
        reject(err);
      }
    }, 2000);
  });
};

const registerNotificationListeners = () => {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on('parcel-booked', async (data) => {
    const startTime = new Date().toISOString();
    console.log(
      `[NOTIFY] start ${startTime} | trackingId=${data?.trackingId} destination=${data?.destinationCity} email=${data?.email}`
    );

    try {
      await simulateSmsNotification(data);
      const doneTime = new Date().toISOString();
      console.log(
        `[NOTIFY] done ${doneTime} | SMS notification sent for ${data.trackingId} to ${data.email}`
      );
    } catch (err) {
      console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
    }
  });

  parcelEvents.on('error', (err) => {
    console.error(`[NOTIFY] emitter error | ${err.message}`);
  });
};

module.exports = {
  registerNotificationListeners,
};
