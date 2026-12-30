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


// My Bookings
router.get(
    "/my",
    isLoggedIn,
    wrapAsync(myBookings)
);


// New Booking Form
router.get(
    "/listings/:id/new",
    isLoggedIn,
    wrapAsync(newBookingForm)
);


// Create Booking
router.post(
    "/listings/:id",
    isLoggedIn,
    validateBooking,
    wrapAsync(createBooking)
);


// Cancel Booking
router.post(
    "/:bookingId/cancel",
    isLoggedIn,
    wrapAsync(cancelBooking)
);


module.exports = router;
