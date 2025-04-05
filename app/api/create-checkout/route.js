import { NextResponse } from 'next/server';

export async function POST(request) {
  const { products } = await request.json();
  console.log('Products to add:', products);

  // 1. D'abord, récupérer les variants des produits
  const getVariantsQuery = `
    query getVariants($ids: [ID!]!) {
      nodes(ids: $ids) {
        ... on Product {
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
  `;

  try {
    // Vérification des variables d'environnement
    if (!process.env.SHOPIFY_STORE_URL || !process.env.SHOPIFY_STOREFRONT_TOKEN) {
      console.error('Missing Shopify configuration');
      return NextResponse.json({ error: 'Store configuration error' }, { status: 500 });
    }

    // Récupérer les variants
    const variantsResponse = await fetch(`${process.env.SHOPIFY_STORE_URL}/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({
        query: getVariantsQuery,
        variables: {
          ids: products.map(p => p.id)
        }
      }),
    });

    const variantsData = await variantsResponse.json();
    const variantIds = variantsData.data.nodes.map(node => 
      node.variants.edges[0].node.id
    );

    // 2. Créer le panier avec les variants
    const cartCreateMutation = `
      mutation cartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const cartInput = {
      input: {
        lines: variantIds.map((variantId, index) => ({
          merchandiseId: variantId,
          quantity: products[index].quantity || 1
        }))
      }
    };

    const cartResponse = await fetch(`${process.env.SHOPIFY_STORE_URL}/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({
        query: cartCreateMutation,
        variables: cartInput
      }),
    });

    const cartData = await cartResponse.json();
    console.log('Cart creation response:', cartData);

    if (cartData.errors || cartData.data?.cartCreate?.userErrors?.length > 0) {
      console.error('Cart creation failed:', cartData);
      return NextResponse.json({ error: 'Failed to create cart' }, { status: 400 });
    }

    const checkoutUrl = cartData.data?.cartCreate?.cart?.checkoutUrl;
    return NextResponse.json({ 
      success: true, 
      cartUrl: checkoutUrl || `${process.env.SHOPIFY_STORE_URL}/cart`
    });

  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
