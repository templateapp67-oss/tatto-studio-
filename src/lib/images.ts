export const IMAGES = {
  hero: 'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=1800&q=80',
  heroAccent:
    'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=1200&q=80',
  studioInterior:
    'https://images.unsplash.com/photo-1568515387631-8b04580ea3f4?auto=format&fit=crop&w=1600&q=80',
  artistSketching:
    'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=1400&q=80',
  workstation:
    'https://images.unsplash.com/photo-1607008829749-c0f284a49841?auto=format&fit=crop&w=1400&q=80',
  flashSheets:
    'https://images.unsplash.com/photo-1564859228273-274232fdb516?auto=format&fit=crop&w=1400&q=80',
  consultation:
    'https://images.unsplash.com/photo-1598211686290-a8ef209d87c5?auto=format&fit=crop&w=1400&q=80',
  fineLine:
    'https://images.unsplash.com/photo-1568515045052-f9a854d70bfd?auto=format&fit=crop&w=1400&q=80',
  portfolio:
    'https://images.unsplash.com/photo-1542596594-649edbc13630?auto=format&fit=crop&w=1400&q=80',
  inkTools:
    'https://images.unsplash.com/photo-1571974599782-87624638275e?auto=format&fit=crop&w=1400&q=80',
  sketchbook:
    'https://images.unsplash.com/photo-1604881991720-f91add269bed?auto=format&fit=crop&w=1400&q=80',
  artistPortrait:
    'https://images.unsplash.com/photo-1542740348-39501cd6e2b4?auto=format&fit=crop&w=1400&q=80',
};

export function serviceImage(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('fine')) return IMAGES.fineLine;
  if (n.includes('cover')) return IMAGES.portfolio;
  if (n.includes('touch')) return IMAGES.workstation;
  if (n.includes('custom')) return IMAGES.artistSketching;
  if (n.includes('small')) return IMAGES.inkTools;
  if (n.includes('consult')) return IMAGES.consultation;
  if (n.includes('flash')) return IMAGES.flashSheets;
  if (n.includes('sketch')) return IMAGES.sketchbook;
  return IMAGES.studioInterior;
}
