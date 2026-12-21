// The database's check on project slugs: lower-case letters and digits, words joined by single hyphens
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const SLUG_MAX_LENGTH = 100

/**
 * Builds a slug from a title, by the rule the migration filled the existing slugs with
 * @param {string} title - Title to build the slug from
 * @returns {string} Slug of at most SLUG_MAX_LENGTH characters
 */
export function slugify(title) {
  return (title ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, '')
}
