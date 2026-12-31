
const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");


module.exports.newBookingForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

   
    if (listing.owner.equals(req.user._id)) {
        req.flash("error", "You cannot book your own property!");
        return res.redirect(`/listings/${id}`);
    }

    res.render("booking/new.ejs", { listing });
};



module.exports.createBooking = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    if (listing.owner.equals(req.user._id)) {
        req.flash("error", "You cannot book your own property!");
        return res.redirect(`/listings/${id}`);
    }

    const { checkIn, checkOut, guests } = req.body.booking;

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    const today = new Date();
    today.setHours(0, 0, 0, 0);


    if (
        isNaN(startDate.getTime()) ||
        isNaN(endDate.getTime()) ||
        startDate < today ||
        endDate <= startDate
    ) {
        req.flash("error", "Please select valid booking dates!");
        return res.redirect(`/bookings/listings/${id}/new`);
    }

    
    const timeDifference = endDate - startDate;

    const nights = Math.round(
        timeDifference / (1000 * 60 * 60 * 24)
    );

    const existingBooking = await Booking.findOne({
        listing: id,
        status: "Confirmed",
        checkIn: { $lt: endDate },
        checkOut: { $gt: startDate }
    });

    if (existingBooking) {
        req.flash("error", "Property is already booked for these dates!");
        return res.redirect(`/bookings/listings/${id}/new`);
    }

    const pricePerNight = listing.price;
    const totalPrice = nights * pricePerNight;

    const newBooking = new Booking({
        listing: id,
        user: req.user._id,
        checkIn: startDate,
        checkOut: endDate,
        guests,
        pricePerNight,
        totalPrice,
        status: "Confirmed"
    });

    await newBooking.save();

    req.flash("success", "Your booking has been confirmed!");

    res.redirect("/bookings/my");
};



module.exports.myBookings = async (req, res) => {
    const bookings = await Booking.find({
        user: req.user._id
    })
    .populate("listing")
    .sort({ createdAt: -1 });

    res.render("booking/index.ejs", { bookings });
};



module.exports.cancelBooking = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findOne({
        _id: bookingId,
        user: req.user._id
    });

    if (!booking) {
        req.flash("error", "Booking not found!");
        return res.redirect("/bookings/my");
    }

    if (booking.status === "Cancelled") {
        req.flash("error", "Booking is already cancelled!");
        return res.redirect("/bookings/my");
    }

    booking.status = "Cancelled";
    await booking.save();
    req.flash("success", "Booking cancelled successfully!");

    res.redirect("/bookings/my");
};
