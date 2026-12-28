/** Link to the inquiry form with the mineral category filled in (MIN-04). */
export function inquiryHref(category: string) {
  return `/contact?area=offtake&category=${encodeURIComponent(category)}#inquiry`;
}
