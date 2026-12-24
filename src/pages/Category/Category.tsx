import { Tags } from 'lucide-react'
import { GroupPage, type GroupConfig } from '@/pages/Groups/GroupPage'

const CONFIG: GroupConfig = {
  title: 'Categories',
  one: 'category',
  icon: Tags,
  baseUrl: '/category',
  listKey: 'categories',
  productFilter: 'categoryId',
}

const Category = () => <GroupPage config={CONFIG} />

export default Category
