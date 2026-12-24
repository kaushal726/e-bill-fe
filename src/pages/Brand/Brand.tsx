import { Tag } from 'lucide-react'
import { GroupPage, type GroupConfig } from '@/pages/Groups/GroupPage'

const CONFIG: GroupConfig = {
  title: 'Brands',
  one: 'brand',
  icon: Tag,
  baseUrl: '/brand',
  listKey: 'brands',
  productFilter: 'brandId',
}

const Brand = () => <GroupPage config={CONFIG} />

export default Brand
