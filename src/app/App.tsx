import { CreateRoomPage } from '@/features/create/pages'
import { HomePage, JoinPage } from '@/features/home/pages'
import { ResultsPage, RoomPage } from '@/features/room/pages'
import { Route } from '@/shared/enums'
import { useHashPath } from '@/shared/hooks'
import { AppLayout } from '@/shared/layouts'
import { matchRoute } from '@/shared/utils'

const App = () => {
  const path = useHashPath()
  const { route, params } = matchRoute(path)
  const roomId = params.roomId?.toUpperCase() ?? ''

  const renderPage = () => {
    switch (route) {
      case Route.JOIN:
        return <JoinPage />
      case Route.CREATE:
      case Route.CREATE_CATEGORY:
      case Route.CREATE_TEMPLATE:
        return <CreateRoomPage category={params.category} template={params.template} />
      case Route.ROOM:
        return <RoomPage roomId={roomId} />
      case Route.ROOM_RESULTS:
        return <ResultsPage roomId={roomId} />
      default:
        return <HomePage />
    }
  }

  return <AppLayout pageKey={path}>{renderPage()}</AppLayout>
}

export default App
