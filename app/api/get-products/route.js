import { NextResponse } from 'next/server';

export async function POST(request) {
  const { conditions } = await request.json();
  
  // Build the query using the top conditions as tags
  const tagQuery = `tag:${conditions[0]} OR tag:${conditions[1]} OR tag:${conditions[2]}`;
  const query = `
    query Products {
      products(first: 6, query:"${conditions[0]}") {
        edges {
          node {
            id
            title
            handle
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                }
              }
            }
            variants(first: 1) {
              edges {
                node {
                  id
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(`${process.env.SHOPIFY_STORE_URL}/admin/api/2025-04/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': process.env.SHOPIFY_STOREFRONT_ADMIN_TOKEN,
      },
      body: JSON.stringify({ query }),
    }); 

    const data = await response.json();

    if (!data.data?.products?.edges) {
      return NextResponse.json({ error: 'Invalid product data received' }, { status: 500 });
    }

    const formattedProducts = data.data.products.edges.map(({ node }) => ({
      id: node.id,
      title: node.title,
      price: `${node.priceRange.minVariantPrice.amount} ${node.priceRange.minVariantPrice.currencyCode}`,
      imageUrl: node.images.edges[0]?.node.url || '',
      variantId: node.variants.edges[0]?.node.id || '',
    }));

    return NextResponse.json({ products: formattedProducts });
  } catch (error) {
    console.error('Shopify API error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
