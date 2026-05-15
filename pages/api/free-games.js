// pages/api/free-games.js
// Proxies the Epic Games Store free games API to avoid CORS issues

export default async function handler(req, res) {
  const EPIC_API =
    'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US';

  try {
    const response = await fetch(EPIC_API, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    if (!response.ok) {
      throw new Error(`Epic API responded with ${response.status}`);
    }

    const data = await response.json();

    // Parse out only the free games (current + upcoming)
    const games = data?.data?.Catalog?.searchStore?.elements ?? [];

    const now = new Date();

    const freeGames = games
      .filter((game) => {
        const promo =
          game?.promotions?.promotionalOffers?.[0]?.promotionalOffers?.[0];
        return promo && promo.discountSetting?.discountPercentage === 0;
      })
      .map((game) => {
        const promo =
          game.promotions.promotionalOffers[0].promotionalOffers[0];
        const upcoming =
          game?.promotions?.upcomingPromotionalOffers?.[0]
            ?.promotionalOffers?.[0];

        // Find best image
        const thumbnail =
          game.keyImages?.find((img) => img.type === 'DieselStoreFrontWide')
            ?.url ||
          game.keyImages?.find((img) => img.type === 'OfferImageWide')?.url ||
          game.keyImages?.find((img) => img.type === 'Thumbnail')?.url ||
          game.keyImages?.[0]?.url ||
          null;

        const slug =
          game.catalogNs?.mappings?.[0]?.pageSlug ||
          game.productSlug ||
          game.urlSlug;

        return {
          id: game.id,
          title: game.title,
          description: game.description,
          thumbnail,
          publisher: game.seller?.name || 'Unknown',
          originalPrice: game.price?.totalPrice?.fmtPrice?.originalPrice || 'Free',
          startDate: promo.startDate,
          endDate: promo.endDate,
          url: slug ? `https://store.epicgames.com/en-US/p/${slug}` : 'https://store.epicgames.com/en-US/free-games',
          status: 'current',
        };
      });

    // Also grab upcoming free games
    const upcomingFreeGames = games
      .filter((game) => {
        const upcoming =
          game?.promotions?.upcomingPromotionalOffers?.[0]
            ?.promotionalOffers?.[0];
        const hasCurrent =
          game?.promotions?.promotionalOffers?.[0]?.promotionalOffers?.length >
          0;
        return upcoming && !hasCurrent;
      })
      .map((game) => {
        const upcoming =
          game.promotions.upcomingPromotionalOffers[0].promotionalOffers[0];

        const thumbnail =
          game.keyImages?.find((img) => img.type === 'DieselStoreFrontWide')
            ?.url ||
          game.keyImages?.find((img) => img.type === 'OfferImageWide')?.url ||
          game.keyImages?.find((img) => img.type === 'Thumbnail')?.url ||
          game.keyImages?.[0]?.url ||
          null;

        const slug =
          game.catalogNs?.mappings?.[0]?.pageSlug ||
          game.productSlug ||
          game.urlSlug;

        return {
          id: game.id,
          title: game.title,
          description: game.description,
          thumbnail,
          publisher: game.seller?.name || 'Unknown',
          originalPrice: game.price?.totalPrice?.fmtPrice?.originalPrice || 'Free',
          startDate: upcoming.startDate,
          endDate: upcoming.endDate,
          url: slug ? `https://store.epicgames.com/en-US/p/${slug}` : 'https://store.epicgames.com/en-US/free-games',
          status: 'upcoming',
        };
      });

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).json({
      current: freeGames,
      upcoming: upcomingFreeGames,
      fetchedAt: now.toISOString(),
    });
  } catch (err) {
    console.error('Epic API error:', err);
    res.status(500).json({ error: 'Failed to fetch free games', details: err.message });
  }
}
