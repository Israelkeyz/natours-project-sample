class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  filter() {
    // 1A) Filtering
    const queryObj = { ...this.queryString };
    const excludedFields = ["page", "limit", "sort", "fields"];

    excludedFields.forEach((el) => delete queryObj[el]);

    console.log(this.query, queryObj);

    // 1B) Advanced Filtering
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt\b)/g, (match) => `$${match}`);

    console.log(JSON.parse(queryStr));

    this.query = this.query.find(JSON.parse(queryStr));
    //let query = Tour.find(JSON.parse(queryStr))

    return this; // if this method (filter()) is called, it also returns the entire object so it can be used by the other methods in this class
  }

  sort() {
    // 2) Sorting
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      console.log(sortBy);
      this.query = this.query.sort(sortBy);
      // sort('price ratingsAverage')
    } else {
      this.query = this.query.sort("-createdAt");
    }

    return this; // if this method (sort()) is called, it also returns the entire object so it can be used by the other methods in this class
    // i.e returns the entire object that will contain the other methods such as filter(), sort(), paginate(), limitFields()
  }

  limitFields() {
    // 3) Field Limiting
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }

    return this;
  }

  paginate() {
    // 4) Pagination
    const page = this.queryString.page * 1 || 1;
    const limit = this.queryString.limit * 1 || 100;
    const skip = (page - 1) * limit;

    // page=3&limit=10, 1-10, page 1, 11-20, page 2, 21-30, page 3
    this.query = this.query.skip(skip).limit(limit);

    //     // We comment this out, because requesting an object which has zero results is not really an error
    //     // Not seeing any results is enough for the user to realize that the page doesn't contain any more data
    //     if (this.queryString.page) {
    //         const numTours = await Tour.countDocuments()
    //         if (skip >= numTours) throw new Error('This page does not exist')
    //     }
    return this;
  }
}

module.exports = APIFeatures;
