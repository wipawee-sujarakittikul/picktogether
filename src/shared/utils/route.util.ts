import { Route } from '@/shared/enums'

type ParamName<Path extends string> = Path extends `${string}:${infer Name}/${infer Rest}`
  ? Name | ParamName<`/${Rest}`>
  : Path extends `${string}:${infer Name}`
    ? Name
    : never

export const generatePath = <T extends Route>(
  route: T,
  params?: Record<ParamName<`${T}`>, string>,
) => {
  const values: Record<string, string> = params ?? {}

  return `#${route.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(values[name] ?? ''))}`
}

export const matchRoute = (path: string) => {
  const segments = path.split('/').filter(Boolean)

  for (const route of Object.values(Route)) {
    const pattern = route.split('/').filter(Boolean)
    const isMatch =
      pattern.length === segments.length &&
      pattern.every((part, index) => part.startsWith(':') || part === segments[index])

    if (!isMatch) continue

    const params = Object.fromEntries(
      pattern.flatMap((part, index) =>
        part.startsWith(':') ? [[part.slice(1), segments[index]]] : [],
      ),
    )

    return { route, params }
  }

  return { route: Route.HOME, params: {} as Record<string, string> }
}

export const navigate = (href: string) => {
  window.location.hash = href
}
