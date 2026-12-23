const PAGE_SIZE = 500;

// Supabase returns at most 1,000 rows per request and says nothing about the
// rest, so totals must read page by page. Pass a function that builds the query.
const readAll = async (buildQuery) => {
  const rows = [];

  for (;;) {
    const { data, error } = await buildQuery()
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1);

    if (error) return { data: null, error };
    rows.push(...data);
    if (data.length < PAGE_SIZE) return { data: rows, error: null };
  }
};

module.exports = readAll;
