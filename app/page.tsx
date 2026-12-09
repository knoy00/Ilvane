import { Nav } from '@/components/Client'
import { Craft, Editions, Figures, Finishes, Reserve } from '@/components/Sections'
import { Experience, HeroStage, InsideStage, NightStage } from '@/components/Stage'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Experience>
          <HeroStage />
          <Figures />
          <InsideStage />
          <Finishes />
          <NightStage />
          <Craft />
          <Editions />
          <Reserve />
        </Experience>
      </main>
    </>
  )
}
