import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import '../viste/stile.css'

export const metadata:Metadata = {title:'Magazzino · Next.js',robots:{index:false}}
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="it"><body>{children}</body></html>
}
