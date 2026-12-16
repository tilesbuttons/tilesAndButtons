// Settings shared by the measurements and the report.
export const TODO_COUNT = 1000;

// Mutation budget per step, in MutationObserver records. A step over its budget is flagged
// "OVER BUDGET" in summary.md: the build misses an efficient DOM pattern (reuse nodes, touch only
// what changed). Single-item steps are cheap by rule. Whole-list steps get a few records per changed
// item plus a little for the counters and filter links.
export const PER_ITEM_RECORDS = 3;
export const FIXED_RECORDS = 5;
const proportional = (items) => items * PER_ITEM_RECORDS + FIXED_RECORDS;

export const MUTATION_BUDGET = {
  add: proportional(TODO_COUNT),
  toggleAll: proportional(TODO_COUNT),
  filterActive: proportional(TODO_COUNT),
  filterCompleted: proportional(TODO_COUNT),
  clearCompleted: proportional(TODO_COUNT),
  addOne: FIXED_RECORDS,
  toggleOne: FIXED_RECORDS,
  editOne: FIXED_RECORDS,
  deleteOne: FIXED_RECORDS,
  toggleOneActive: FIXED_RECORDS,
};
