import Solution from "../models/Solution";

export async function getActiveSolutions() {
  return Solution.find({ active: true })
    .sort({ order: 1, _id: 1 })
    .lean();
}

export async function getActiveSolutionBySlug(slug: string) {
  return Solution.findOne({
    slug: slug.toLowerCase(),
    active: true,
  }).lean();
}

export async function getRelatedSolutions(
  currentSlug: string,
  relatedSlugs: string[]
) {
  if (!relatedSlugs.length) {
    return [];
  }

  return Solution.find({
    active: true,
    slug: { $in: relatedSlugs, $ne: currentSlug },
  })
    .select("title slug description icon tags href")
    .lean();
}