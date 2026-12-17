import { Hero } from '@/components/sections/hero'
import { Statement } from '@/components/sections/statement'
import { WorkReel } from '@/components/sections/work-reel'
import { Services } from '@/components/sections/services'
import { About } from '@/components/sections/about'
import { ContactFooter } from '@/components/sections/contact-footer'

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <WorkReel />
      <Services />
      <About />
      <ContactFooter />
    </>
  )
}
