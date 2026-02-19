// const fs = require('fs')
const multer = require('multer');
const sharp = require('sharp');

const Tour = require('./../models/tourModel');
// const APIFeatures = require('./../utils/apiFeatures');
const catchAsync = require('./../utils/catchAsync');
const AppError = require('./../utils/appError');
const factory = require('./handlerFactory');

const multerStorage = multer.memoryStorage(); // this stores the image into memory as a buffer

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError('Not an image! Please upload only images.', 400), false);
  }
};

// const upload = multer({ dest: 'public/img/users' });
const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

const uploadTourImages = upload.fields([
  { name: 'imageCover', maxCount: 1 },
  { name: 'images', maxCount: 3 },
]);

// upload.single('image') req.file
// upload.array('images', 5) req.files

const resizeTourImages = catchAsync(async (req, res, next) => {
  console.log(req.files);

  if (!req.files.imageCover || !req.files.images) return next();

  // 1) Cover Image
  const imageCoverFileName = `tour-${req.params.id}-${Date.now()}-cover.jpeg`;
  await sharp(req.files.imageCover[0].buffer)
    .resize(2000, 1333)
    .toFormat('jpeg')
    .jpeg({ quality: 90 })
    .toFile(`public/img/tours/${imageCoverFileName}`);
  req.body.imageCover = imageCoverFileName;

  // 2 Images

  req.body.images = [];

  await Promise.all(
    req.files.images.map(async (file, i) => {
      const filename = `tour-${req.params.id}-${Date.now()}-${i + 1}.jpeg`;

      await sharp(file.buffer)
        .resize(2000, 1333)
        .toFormat('jpeg')
        .jpeg({ quality: 90 })
        .toFile(`public/img/tours/${filename}`);

      req.body.images.push(filename);
    }),
  );
  next();
});

const aliasTopTours = (req, res, next) => {
  req.query.limit = '5';
  req.query.sort = '-ratingsAverage,price';
  req.query.fields = 'name,price,ratingsAverage,summary,difficulty';
  next();
};

// No longer need this. This was used the file system for data
// Essentially for testing purposes
// const tours = JSON.parse(fs.readFileSync(`${__dirname}/../dev-data/data/tours-simple.json`))

// const checkID = (req, res, next, val) => {
//     //  console.log(req.params)
//     // const id = req.params.id * 1
//     // const tour = tours.find(el => el.id === id)
//     // console.log(tour)
//     // if (!tour) {
//     console.log(`Tour id is ${val}`)
//     if(req.params.id * 1 > tours.length) {
//         return res.status(404).json({
//             status: 'fail',
//             message: 'Invalid ID'
//         })
//     }
//     next()
// }

// Mongoose driver takes care of this validation
// const checkBody = (req, res, next) => {
//     if (!req.body.name || !req.body.price){
//         return res.status(400).json({
//             status: 'fail',
//             message: 'Missing name or price!'
//         })
//     }
//     next()
// }

// class APIFeatures {
//   constructor(query, queryString) {
//     this.query = query;
//     this.queryString = queryString;
//   }

//   filter() {
//     // 1A) Filtering
//     const queryObj = { ...this.queryString };
//     const excludedFields = ["page", "limit", "sort", "fields"];

//     excludedFields.forEach((el) => delete queryObj[el]);

//     console.log(this.query, queryObj);

//     // 1B) Advanced Filtering
//     let queryStr = JSON.stringify(queryObj);
//     queryStr = queryStr.replace(/\b(gte|gt|lte|lt\b)/g, (match) => `$${match}`);

//     console.log(JSON.parse(queryStr));

//     this.query = this.query.find(JSON.parse(queryStr));
//     //let query = Tour.find(JSON.parse(queryStr))

//     return this; // if this method (filter()) is called, it also returns the entire object so it can be used by the other methods in this class
//   }

//   sort() {
//     // 2) Sorting
//     if (this.queryString.sort) {
//       const sortBy = this.queryString.sort.split(",").join(" ");
//       console.log(sortBy);
//       this.query = this.query.sort(sortBy);
//       // sort('price ratingsAverage')
//     } else {
//       this.query = this.query.sort("-createdAt");
//     }

//     return this; // if this method (sort()) is called, it also returns the entire object so it can be used by the other methods in this class
//     // i.e returns the entire object that will contain the other methods such as filter(), sort(), paginate(), limitFields()
//   }

//   limitFields() {
//     // 3) Field Limiting
//     if (this.queryString.fields) {
//       const fields = this.queryString.fields.split(",").join(" ");
//       this.query = this.query.select(fields);
//     } else {
//       this.query = this.query.select("-__v");
//     }

//     return this;
//   }

//   paginate() {
//     // 4) Pagination
//     const page = this.queryString.page * 1 || 1;
//     const limit = this.queryString.limit * 1 || 100;
//     const skip = (page - 1) * limit;

//     // page=3&limit=10, 1-10, page 1, 11-20, page 2, 21-30, page 3
//     this.query = this.query.skip(skip).limit(limit);

//     //     // We comment this out, because requesting an object which has zero results is not really an error
//     //     // Not seeing any results is enough for the user to realize that the page doesn't contain any more data
//     //     if (this.queryString.page) {
//     //         const numTours = await Tour.countDocuments()
//     //         if (skip >= numTours) throw new Error('This page does not exist')
//     //     }
//     return this;
//   }
// }

const getAllTours = factory.getAll(Tour);
// const getAllTours = catchAsync(async (req, res, next) => {
//   // console.log(req.requestTime)
//   // try {
//   // console.log(req.query);
//   /* // BUILD QUERY
//         // 1A) Filtering
//         const queryObj = {...req.query}
//         const excludedFields = ['page', 'limit', 'sort', 'fields']

//         excludedFields.forEach(el => delete queryObj[el])

//         console.log(req.query, queryObj)

//         // 1B) Advanced Filtering
//         let queryStr = JSON.stringify(queryObj)
//         queryStr = queryStr.replace(/\b(gte|gt|lte|lt\b)/g, match=> `$${match}`)

//         console.log(JSON.parse(queryStr))
//         let query = Tour.find(JSON.parse(queryStr))

//         // {difficulty: 'easy', duration: {gte: 5}}
//         // const query = Tour.find()
//         // .where('duration').equals(5)
//         // .where('difficulty').equals('easy')

//         // 2) Sorting
//         if (req.query.sort) {
//             const sortBy = req.query.sort.split(',').join(' ')
//             console.log(sortBy)
//             query = query.sort(sortBy)
//             // sort('price ratingsAverage')
//         } else {
//             query = query.sort('-createdAt')
//         }

//         // 3) Field Limiting
//         if (req.query.fields) {
//             const fields = req.query.fields.split(',').join(' ')
//             query = query.select(fields)
//         } else {
//             query = query.select('-__v')
//         }

//         // 4) Pagination
//         const page = req.query.page * 1 || 1
//         const limit = req.query.limit * 1 || 100
//         const skip = (page - 1) * limit

//         // page=3&limit=10, 1-10, page 1, 11-20, page 2, 21-30, page 3
//         query = query.skip(skip).limit(limit)

//         if (req.query.page) {
//             const numTours = await Tour.countDocuments()
//             if (skip >= numTours) throw new Error('This page does not exist')
//         } */

//   // EXECUTE QUERY
//   const features = new APIFeatures(Tour.find(), req.query)
//     .filter()
//     .sort()
//     .limitFields()
//     .paginate();
//   const tours = await features.query;
//   // query.sort().select().skip().limit()

//   // SEND RESPONSE
//   res.status(200).json({
//     status: 'success',
//     // requestedAt: req.requestTime,
//     results: tours.length,
//     data: {
//       tours,
//     },
//   });
//   // } catch (err) {
//   //   res.status(404).json({
//   //     status: 'fail',
//   //     // requestedAt: req.requestTime,
//   //     message: err,
//   //   });
//   // }
// });

// const getTour = catchAsync(async (req, res, next) => {
//   // try {
//   const tour = await Tour.findById(req.params.id).populate('reviews');
//   //const tour = await Tour.findOne({_id: req.params.id})
//   // It's our mongoose that gives us the findById method which does the same thing above

//   if (!tour) {
//     return next(new AppError('No tour was found for that ID', 404));
//   }
//   res.status(200).json({
//     status: 'success',
//     data: { tour },
//   });
//   // } catch (err) {
//   //   res.status(404).json({
//   //     status: 'fail',
//   //     message: err,
//   //   });
//   // }
// });

// const catchAsync = (fn) => {
//   return (req, res, next) => {
//     fn(req, res, next).catch((err) => next(err));
//   };
// };

const getTour = factory.getOne(Tour, { path: 'reviews' });
// const popOptions = { path: 'reviews' }

const createTour = factory.createOne(Tour);

const updateTour = factory.updateOne(Tour);

// const deleteTour = catchAsync(async (req, res, next) => {
//   // if(req.params.id > tours.length) {
//   //     return res.status(404).json({
//   //         status: 'fail',
//   //         message: 'Invalid ID'
//   //     })
//   // }
//   // try {
//   const tour = await Tour.findByIdAndDelete(req.params.id);

//   if (!tour) {
//     return next(new AppError('No tour was found for that ID', 404));
//   }

//   res.status(204).json({
//     status: 'success',
//     data: null,
//   });
//   // } catch (err) {
//   //   res.status.json({
//   //     status: 'fail',
//   //     message: err,
//   //   });
//   // }
// });

const deleteTour = factory.deleteOne(Tour);

const getTourStats = catchAsync(async (req, res, next) => {
  // try {
  const stats = await Tour.aggregate([
    { $match: { ratingsAverage: { $gte: 4.5 } } },
    {
      $group: {
        _id: { $toUpper: '$difficulty' },
        num: { $sum: 1 },
        numRatings: { $sum: '$ratingsQuantity' },
        avgRating: { $avg: '$ratingsAverage' },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
      },
    },
    {
      $sort: { avgPrice: 1 },
    },
    //   {
    //     $match: { _id: { $ne: "EASY" } },
    //   },
  ]);

  res.status(200).json({
    status: 'success',
    data: { stats },
  });
  // } catch (err) {
  //   res.status(404).json({
  //     status: 'fail',
  //     message: err,
  //   });
  // }
});

const getMonthlyPlan = catchAsync(async (req, res, next) => {
  // try {
  const year = req.params.year * 1;

  const plan = await Tour.aggregate([
    {
      $unwind: '$startDates',
    },
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: { $month: '$startDates' },
        numTourStarts: { $sum: 1 },
        tours: { $push: '$name' },
      },
    },
    {
      $addFields: { month: '$_id' },
    },
    {
      $project: {
        // to hide a field
        _id: 0,
      },
    },
    {
      $sort: { numTourStarts: -1 },
    },
    {
      $limit: 12, //limits the result to 12, i.e 12 months
    },
  ]);

  res.status(200).json({
    status: 'success',
    data: { plan },
  });
  // } catch (err) {
  //   res.status(404).json({
  //     status: 'fail',
  //     message: err,
  //   });
  // }
});

// //tours-within/:distance/center/:latlng/unit/mi
// /tours-within/233/center/34.0187188,-119.0712466/unit/mi
const getToursWithin = catchAsync(async (req, res, next) => {
  const { distance, latlng, unit } = req.params;
  const [lat, lng] = latlng.split(',');

  // converting the :distane to radians
  const radius = unit === 'mi' ? distance / 3963.2 : distance / 6378.1; // i.e convert either from miles or km

  if (!lat || !lng) {
    next(
      new AppError(
        'Please provide latitude and longitude in the format lat,lng',
        400,
      ),
    );
  }
  console.log(distance, lat, lng, unit);
  const tours = await Tour.find({
    startLocation: { $geoWithin: { $centerSphere: [[lng, lat], radius] } },
  });

  res.status(200).json({
    status: 'success',
    results: tours.length,
    data: {
      data: tours,
    },
  });
});

const getDistances = catchAsync(async (req, res, next) => {
  const { latlng, unit } = req.params;
  const [lat, lng] = latlng.split(',');

  const multiplier = unit === 'mi' ? 0.000621371 : 0.001; //by default, distance is in meters, but we want to convert to miles if the unit (of our query) is in miles

  if (!lat || !lng) {
    next(
      new AppError(
        'Please provide latitude and longitude in the format lat,lng',
        400,
      ),
    );
  }

  const distances = await Tour.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [lng * 1, lat * 1],
        },
        distanceField: 'distance',
        distanceMultiplier: multiplier, //will be multiplied by the value in the 'distance' field
      },
    },
    {
      $project: {
        // the project pipeline is to set only the fields that will be displayed in our query
        distance: 1,
        name: 1,
      },
    },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      data: distances,
    },
  });
});

module.exports = {
  getAllTours: getAllTours,
  getTour: getTour,
  createTour: createTour,
  updateTour: updateTour,
  deleteTour: deleteTour,
  aliasTopTours: aliasTopTours,
  getTourStats: getTourStats,
  getMonthlyPlan: getMonthlyPlan,
  // checkID: checkID,
  // checkBody: checkBody
  getToursWithin: getToursWithin,
  getDistances: getDistances,
  uploadTourImages: uploadTourImages,
  resizeTourImages: resizeTourImages,
};
