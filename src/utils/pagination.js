export const getPaginatedResults = async (Model, query = {}, reqQuery = {}, populate = "") => {
  const page = parseInt(reqQuery.page, 10) || 1;
  const limit = parseInt(reqQuery.limit, 10) || 10;
  const skip = (page - 1) * limit;

  let dbQuery = Model.find(query).sort("-createdAt").skip(skip).limit(limit);

  if (populate) {
    dbQuery = dbQuery.populate(populate);
  }

  const results = await dbQuery;
  const total = await Model.countDocuments(query);

  return {
    data: results,
    total,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
