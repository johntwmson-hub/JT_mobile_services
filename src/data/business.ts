export const business = {
  name: 'JT Mobile Services',
  owner: 'John Thomas Williamson',
  city: 'Milton, Ontario',
  serviceArea: 'Milton, Ontario, and surrounding communities within about 75 km',
  phone: '(905) 617-7728',
  phoneUri: '+19056177728',
  email: 'johntwmson@gmail.com',
  instagram: 'JT_mobile_services',
  instagramUrl: 'https://www.instagram.com/JT_mobile_services/',
} as const;

export const services = [
  { slug: 'lawn-maintenance', name: 'Lawn Maintenance', description: 'Mowing, trimming and edging to keep your lawn tidy.', detail: 'For a quote, tell us the approximate size of your lawn and how often you’d like help.' },
  { slug: 'snow-cleanup', name: 'Snow Cleanup', description: 'Clear snow from driveways and walkways.', detail: 'Let us know which areas need clearing, roughly how large they are and when you need the job done.' },
  { slug: 'grass-cleanup', name: 'Grass Cleanup', description: 'Tidy up loose grass and clippings after a cut.', detail: 'Tell us how much of the yard needs cleanup and whether there are piles of clippings or areas that are hard to reach.' },
  { slug: 'window-cleaning', name: 'Window Cleaning', description: 'Clean up dirty glass for a clearer view.', detail: 'Include how many windows need cleaning, which floors they’re on and whether you need the inside, outside or both.' },
  { slug: 'gutter-cleaning', name: 'Gutters & Pressure Washing', description: 'Clear clogged gutters and pressure wash outdoor surfaces.', detail: 'Tell us if you need gutter cleaning, pressure washing or both. For gutters, include how many storeys your home has and any access issues. For pressure washing, describe the surface and its approximate size.' },
  { slug: 'car-detailing', name: 'Car Detailing', description: 'Give your vehicle a clean, fresh finish.', detail: 'Share your vehicle type and what you’d like us to focus on, such as the interior, exterior or specific trouble spots.' },
  { slug: 'small-moving-help', name: 'Small Moving Help', description: 'An extra set of hands for smaller moves and heavy items.', detail: 'List the items you need moved, where they’re going and whether there are stairs or tight spaces.' },
  { slug: 'tire-changes', name: 'Tire Changes', description: 'Get help switching your vehicle’s tires.', detail: 'Tell us your vehicle’s make and model and whether your replacement tires are already mounted on rims.' },
] as const;
