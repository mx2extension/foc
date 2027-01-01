const icons: Record<string, string> = {
  'Technology & IT':'fa-laptop-code', 'Design & Creatives':'fa-palette',
  'Business & Finance':'fa-briefcase', 'Media & Entertainment':'fa-film',
  'Education & Training':'fa-graduation-cap', 'Health & Wellness':'fa-heart-pulse',
  'Beauty & Fashion':'fa-shirt', 'Food & Catering':'fa-utensils',
  'Events & Planning':'fa-calendar-days', 'Home & Repair Services':'fa-screwdriver-wrench',
  'Logistics & Transport':'fa-truck', 'Agriculture & Environment':'fa-seedling',
  'Legal & Admin Services':'fa-scale-balanced', 'Construction & Real Estate':'fa-building',
  'Construction & Engineering':'fa-helmet-safety', 'Real Estate':'fa-house'
}
export function providerCategoryIcon(category: string) { return icons[category] || 'fa-briefcase' }
