export const createFilterQueryObject = (data) => {
  console.log(data);
  const filter = {};
  if (data.q) {
    const search = data.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: search, $options: "i" };
    filter.$or = [{ url: regex }, { title: regex }, { note: regex }];
  }

  if (data.tag) {
    filter.tags = data.tag;
  }

  if (data.view) {
    if (data.view === "favorites") {
      filter.isFavorite = true;
    }
    if (data.view === "untagged") {
      filter.tags = [];
    }
  }
  return filter;
};

const sort = {
  asc: { createdAt: 1 },
  desc: { createdAt: -1 },
  title: { title: 1 },
};

export const sortFilterQueryObject = (data) => {
  return sort[data.sort];
};
