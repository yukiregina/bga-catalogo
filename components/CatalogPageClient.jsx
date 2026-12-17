'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { searchProducts } from '@/lib/search'
import { track } from '@/lib/analytics'

// `categories` vem de app/catalogo/page.jsx (Server Component), já com
// `productCount` resolvido. Mesmo motivo do ProductFinder: sendo client, um
// import de lib/products.js traria o catalog.json inteiro pro navegador.
export default function CatalogPageClient({ categories = [] }) {
  const searchParams = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''

  // searchProducts já só cobre famílias em modo "catalog" — o índice
  // (lib/search-index.json) nem inclui as outras.
  const results = query ? searchProducts(query) : []

  return (
    <>
      {query && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-brand text-base font-bold text-brand-primary">
              Resultados para "{query}"
              <span className="font-primary font-normal text-sm text-text-muted ml-2">
                ({results.length} producto{results.length !== 1 ? 's' : ''})
              </span>
            </h2>
            <Link href="/catalogo" className="text-xs font-semibold text-brand-primary hover:underline">
              Limpiar búsqueda ✕
            </Link>
          </div>

          {results.length === 0 ? (
            <p className="text-text-muted text-sm">
              No encontramos productos con ese término. Probá con otra palabra o navegá por familia abajo.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
              {results.map(product => (
                <Link
                  key={product.id}
                  href={`/catalogo/${product.categoryId}/${product.id}`}
                  className="bg-white border border-black/8 rounded-card p-3 flex flex-col transition hover:border-brand-accent hover:shadow-sm focus-visible:border-brand-accent focus-visible:shadow-sm"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={`${product.name} — BGA Electric`}
                      width={200}
                      height={200}
                      loading="lazy"
                      className="w-full aspect-square object-contain rounded bg-surface-elevated mb-3"
                    />
                  ) : (
                    <div className="w-full aspect-square rounded bg-surface-elevated flex items-center justify-center mb-3">
                      <span className="text-[10px] text-text-muted">sin imagen</span>
                    </div>
                  )}
                  {product.code && <div className="font-mono text-[10px] text-text-sku mb-0.5">{product.code}</div>}
                  <div className="text-sm font-semibold text-brand-primary leading-tight mb-1 flex-1">
                    {product.name}
                  </div>
                  {product.categoryName && (
                    <div className="text-[10px] text-text-muted">{product.categoryName}</div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Grid de famílias — estilo LP */}
      {query && (
        <h2 className="font-brand text-base font-bold text-brand-primary mb-4">
          Explorá por familia
        </h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map(cat => {
          const productCount = cat.productCount ?? 0

          return (
            <div
              key={cat.id}
              // Clique em qualquer parte do card (imagem, título, rodapé) conta.
              onClick={() => {
                if (cat.badge) track('click_linea_nueva', { familia: cat.id, badge: cat.badge, origen: 'catalogo' })
              }}
              className="bg-white border border-black/8 rounded-card overflow-hidden hover:shadow-md transition group flex flex-col"
            >
              {/* Imagen */}
              <Link href={`/catalogo/${cat.id}`} className="block relative">
                {cat.badge && (
                  <span className="absolute top-2.5 right-2.5 z-[3] px-2.5 py-1 rounded-[6px] bg-[var(--bolt)] text-[var(--ocean)] text-[11px] font-bold tracking-wide uppercase">
                    {cat.badge}
                  </span>
                )}
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full aspect-[4/3] object-cover"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-surface-elevated flex items-center justify-center">
                    <span className="font-mono text-[10px] text-text-muted uppercase tracking-widest">{cat.id}</span>
                  </div>
                )}
              </Link>

              {/* Contenido */}
              <div className="p-5 flex flex-col flex-1">
                <Link href={`/catalogo/${cat.id}`} className="block flex-1">
                  <div className="font-brand text-base font-bold text-brand-primary mb-2 group-hover:text-brand-primary transition">
                    {cat.name}
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-3">
                    {cat.cardDescription ?? cat.description}
                  </p>
                </Link>

                {/* Footer do card */}
                <div className="mt-4 pt-4 border-t border-border-subtle">
                  <Link
                    href={`/catalogo/${cat.id}`}
                    className="text-xs font-semibold text-brand-primary"
                  >
                    {productCount > 0
                      ? `${productCount} producto${productCount !== 1 ? 's' : ''} →`
                      : 'Ver familia →'}
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
