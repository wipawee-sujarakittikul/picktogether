import {
  CategoryExplorer,
  HomeHero,
  HowItWorks,
  RoomJoinForm,
  TemplateList,
} from '@/features/home/components'

const HomePage = () => (
  <div data-testid="home-page">
    <div className="relative isolate grid items-center gap-6 py-4 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
      <HomeHero />
      <RoomJoinForm />
    </div>
    <CategoryExplorer />
    <TemplateList />
    <HowItWorks />
  </div>
)

export default HomePage
