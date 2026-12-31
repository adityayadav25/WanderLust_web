const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, validateBooking } = require("../middleware.js");

//console.log("BOOKING FILE LOADED");

const {
    newBookingForm,
    createBooking,
    myBookings,
    cancelBooking
} = require("../controllers/booking.js");



router.get(
    "/my",
    isLoggedIn,
    wrapAsync(myBookings)
);


router.get(
    "/listings/:id/new",
    isLoggedIn,
    wrapAsync(newBookingForm)
);


router.post(
    "/listings/:id",
    isLoggedIn,
    validateBooking,
    wrapAsync(createBooking)
);



router.post(
    "/:bookingId/cancel",
    isLoggedIn,
    wrapAsync(cancelBooking)
);


module.exports = router;
