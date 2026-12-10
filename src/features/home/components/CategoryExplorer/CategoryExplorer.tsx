import { useState } from 'react'

import { Search } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Typography } from '@/shared/components'
import { Input } from '@/shared/components/ui'
import { CATEGORIES } from '@/shared/constants'
import { Route } from '@/shared/enums'
import { useTranslation } from '@/shared/hooks'
import { generatePath } from '@/shared/utils'

const CategoryExplorer = () => {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const matches = CATEGORIES.filter((category) =>
    [category.id, t(category.labelKey), t(category.textKey)]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
  const visible = matches.length ? matches : CATEGORIES.filter(({ id }) => id === 'custom')

  return (
    <section data-testid="home-category" className="flex flex-col gap-4 py-8">
      <Typography as="h2" variant="h2" weight="bold" data-testid="home-category-title">
        {t('categoriesTitle')}
      </Typography>
      <Typography variant="body-m" className="text-muted-foreground">
        {t('categoriesText')}
      </Typography>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          data-testid="home-category-search-input"
          className="rounded-full bg-card pl-12"
          aria-label={t('searchCategory')}
          placeholder={t('searchCategory')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <AnimatePresence mode="popLayout">
          {visible.map(({ id, labelKey, textKey, icon: Icon }) => (
            <motion.li
              key={id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <a
                data-testid={`home-category-${id}-link`}
                data-category={id}
                href={generatePath(Route.CREATE_CATEGORY, { category: id })}
                className="card-surface lift group flex h-full flex-col gap-3 p-4 hover:border-cat sm:p-5"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-cat/15 text-cat transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Icon aria-hidden />
                </span>
                <Typography as="span" variant="body-m" weight="bold">
                  {t(labelKey)}
                </Typography>
                <Typography as="span" variant="caption" className="text-muted-foreground">
                  {t(textKey)}
                </Typography>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}

export default CategoryExplorer
