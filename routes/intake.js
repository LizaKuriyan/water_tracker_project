const express = require('express');
const Intake = require('../models/intakeModel');
const auth = require('../middleware/auth');

const router = express.Router();

/*Add*/
router.get('/dashboard', auth, (req, res) => {
    res.render('dashboard');
});

/*Save*/
router.post('/add', auth, async (req, res) => {
    const today = new Date();
    today.setHours(0,0,0,0);

    const exists = await Intake.findOne({
      userId: req.session.userId,
      date: today
    });

    if (exists) 
    {
      return res.render('added');
    }

    await Intake.create({
      userId: req.session.userId,
      quantity: req.body.quantity,
      date: today
    });

    res.redirect('/dashboard');
});


/*Show List*/
router.get('/list', auth, async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = 5;
    const skip = (page - 1) * limit;

    const count = await Intake.countDocuments({ userId: req.session.userId });
    const totalPages = Math.ceil(count / limit);

    const intakes = await Intake.find({ userId: req.session.userId })
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    res.render('list', {
      intakes,
      currentPage: page,
      totalPages
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});



/*Edit*/
router.post('/edit/:id', auth, async (req, res) => {
    await Intake.findByIdAndUpdate(req.params.id, {
    quantity: req.body.quantity
    });
    res.redirect('/list');
});

/*Delete*/
router.get('/delete/:id', auth, async (req, res) => {
    await Intake.findByIdAndDelete(req.params.id);
    res.redirect('/list');
});

/*Difference*/
router.get('/difference', auth, (req, res) => {
    res.render('difference', { diff: null });
});

router.post('/difference', auth, async (req, res) => {
    const { from, to } = req.body;

    const fromStart = new Date(from);
    fromStart.setHours(0, 0, 0, 0);

    const fromEnd = new Date(from);
    fromEnd.setHours(23, 59, 59, 999);

    const toStart = new Date(to);
    toStart.setHours(0, 0, 0, 0);

    const toEnd = new Date(to);
    toEnd.setHours(23, 59, 59, 999);

    const fromdata = await Intake.find({
        userId: req.session.userId,
        date: { $gte: fromStart, $lte: fromEnd }
    });

    const todata = await Intake.find({
        userId: req.session.userId,
        date: { $gte: toStart, $lte: toEnd }
    });

    const from_date = fromdata.reduce((sum, i) => sum + i.quantity, 0);

    const to_date = todata.reduce((sum, i) => sum + i.quantity, 0);

    const diff = from_date - to_date;

    res.render('difference', { diff });
});

module.exports = router;
