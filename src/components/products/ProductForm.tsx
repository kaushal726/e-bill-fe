import { Box, Button, HStack, SimpleGrid, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { API_ENDPOINTS } from '@/api/apiEndpoints'
import { request } from '@/api/request'
import {
  NumberField,
  QUANTITY_DECIMALS,
  SelectField,
  TextField,
  type Option,
} from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useApiMutation } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import { useProductGroups } from '@/hooks/useProductGroups'
import type { DiscountType, Product } from '@/types/models'
import { productMargin } from '@/utils/billMath'
import { formatMoney, toNumber } from '@/utils/format'
import { collectErrors } from '@/utils/validate'
import { unitOptions } from './units'

const NEW = '__new'
const DISCOUNT_TYPES: Option<DiscountType>[] = [
  { value: 'percentage', label: 'Percent (%)' },
  { value: 'absolute', label: 'Rupees (₹)' },
]
const GST_MODES: Option<'exclusive' | 'inclusive'>[] = [
  { value: 'exclusive', label: 'Add GST on top' },
  { value: 'inclusive', label: 'Price includes GST' },
]

const toValues = (product?: Product) => ({
  name: product?.name ?? '',
  categoryId: product?.categoryId?._id ?? '',
  newCategoryName: '',
  brandId: product?.brandId?._id ?? '',
  newBrandName: '',
  supplierId: product?.supplierId?._id ?? '',
  purchasePrice: product ? String(product.purchasePrice) : '',
  sellingPrice: product ? String(product.sellingPrice) : '',
  unit: product?.unit || 'pcs',
  stock: product ? String(product.stock) : '',
  minimumStock: product ? String(product.minimumStock) : '',
  gstPercentage: product ? String(product.gstPercentage) : '',
  gstMode: (product?.gstInclusive ? 'inclusive' : 'exclusive') as 'exclusive' | 'inclusive',
  discountType: product?.discountType ?? ('percentage' as DiscountType),
  discountValue: product ? String(product.discountValue) : '',
  size: product?.size ?? '',
  color: product?.color ?? '',
  material: product?.material ?? '',
})

type ProductValues = ReturnType<typeof toValues>

const validate = (form: ProductValues) =>
  collectErrors<keyof ProductValues>({
    name: !form.name.trim() && 'Name is required',
    sellingPrice: toNumber(form.sellingPrice) <= 0 && 'Enter the selling price',
    newCategoryName: form.categoryId === NEW && !form.newCategoryName.trim() && 'Enter a name',
    newBrandName: form.brandId === NEW && !form.newBrandName.trim() && 'Enter a name',
    gstPercentage: toNumber(form.gstPercentage) > 100 && 'Cannot be more than 100%',
    discountValue:
      form.discountType === 'percentage'
        ? toNumber(form.discountValue) > 100 && 'Cannot be more than 100%'
        : toNumber(form.discountValue) > toNumber(form.sellingPrice) && 'More than the price',
  })

const toPayload = ({ gstMode, categoryId, brandId, ...form }: ProductValues) => ({
  ...form,
  name: form.name.trim(),
  categoryId: categoryId === NEW ? '' : categoryId,
  newCategoryName: categoryId === NEW ? form.newCategoryName.trim() : '',
  brandId: brandId === NEW ? '' : brandId,
  newBrandName: brandId === NEW ? form.newBrandName.trim() : '',
  purchasePrice: toNumber(form.purchasePrice),
  sellingPrice: toNumber(form.sellingPrice),
  stock: toNumber(form.stock),
  minimumStock: toNumber(form.minimumStock),
  gstPercentage: toNumber(form.gstPercentage),
  gstInclusive: gstMode === 'inclusive',
  discountValue: toNumber(form.discountValue),
})

const describeMargin = (form: ProductValues) => {
  if (!toNumber(form.purchasePrice) || !toNumber(form.sellingPrice)) return undefined
  const margin = productMargin({ ...form, gstInclusive: form.gstMode === 'inclusive' })
  return margin >= 0 ? `${formatMoney(margin)} above cost` : `${formatMoney(-margin)} below cost`
}

type ProductFormProps = {
  product?: Product
  onClose: () => void
  onSaved?: () => void
}

export const ProductForm = ({ product, onClose, onSaved }: ProductFormProps) => {
  const { values, errors, set, submit } = useForm(toValues(product), validate)
  const [showMore, setShowMore] = useState(!!(product?.size || product?.color || product?.material))
  const groups = useProductGroups()
  const save = useApiMutation(
    (body: ReturnType<typeof toPayload>) =>
      product
        ? request('patch', `${API_ENDPOINTS.PRODUCTS.UPDATE}/${product._id}`, { body })
        : request('post', API_ENDPOINTS.PRODUCTS.CREATE, { body }),
    'Product saved',
  )

  const handleSave = () =>
    submit((form) =>
      save.mutate(toPayload(form), {
        onSuccess: () => {
          onSaved?.()
          onClose()
        },
      }),
    )

  const withNew = (options: Option[], label: string) => [...options, { value: NEW, label }]

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={handleSave}
      title={product ? 'Edit product' : 'New product'}
      submitLabel="Save product"
      isSaving={save.isPending}
      width="680px"
    >
      <TextField
        label="Name"
        required
        autoFocus
        value={values.name}
        error={errors.name}
        onChange={set('name')}
      />
      <SimpleGrid columns={2} gap="4">
        <Box>
          <SelectField
            label="Category"
            placeholder="None"
            value={values.categoryId}
            options={withNew(groups.categories, '+ New category')}
            onChange={set('categoryId')}
          />
          {values.categoryId === NEW && (
            <Box mt="2">
              <TextField
                label="New category"
                value={values.newCategoryName}
                error={errors.newCategoryName}
                onChange={set('newCategoryName')}
              />
            </Box>
          )}
        </Box>
        <Box>
          <SelectField
            label="Brand"
            placeholder="None"
            value={values.brandId}
            options={withNew(groups.brands, '+ New brand')}
            onChange={set('brandId')}
          />
          {values.brandId === NEW && (
            <Box mt="2">
              <TextField
                label="New brand"
                value={values.newBrandName}
                error={errors.newBrandName}
                onChange={set('newBrandName')}
              />
            </Box>
          )}
        </Box>
        <NumberField
          label="Cost price"
          prefix="₹"
          value={values.purchasePrice}
          onChange={set('purchasePrice')}
        />
        <NumberField
          label="Selling price"
          required
          prefix="₹"
          value={values.sellingPrice}
          error={errors.sellingPrice}
          hint={describeMargin(values)}
          onChange={set('sellingPrice')}
        />
      </SimpleGrid>
      <SimpleGrid columns={{ base: 2, md: 3 }} gap="4">
        <NumberField
          label="In stock"
          decimals={QUANTITY_DECIMALS}
          value={values.stock}
          onChange={set('stock')}
        />
        <NumberField
          label="Warn when below"
          decimals={QUANTITY_DECIMALS}
          value={values.minimumStock}
          onChange={set('minimumStock')}
        />
        <SelectField
          label="Unit"
          value={values.unit}
          options={unitOptions(values.unit)}
          onChange={set('unit')}
        />
      </SimpleGrid>
      <SimpleGrid columns={2} gap="4">
        <NumberField
          label="GST"
          suffix="%"
          value={values.gstPercentage}
          error={errors.gstPercentage}
          onChange={set('gstPercentage')}
        />
        <SelectField
          label="GST type"
          value={values.gstMode}
          options={GST_MODES}
          onChange={set('gstMode')}
        />
        <NumberField
          label="Discount"
          value={values.discountValue}
          error={errors.discountValue}
          onChange={set('discountValue')}
        />
        <SelectField
          label="Discount in"
          value={values.discountType}
          options={DISCOUNT_TYPES}
          onChange={set('discountType')}
        />
      </SimpleGrid>
      <SelectField
        label="Usual supplier"
        placeholder="None"
        value={values.supplierId}
        options={groups.suppliers}
        onChange={set('supplierId')}
      />
      {showMore ? (
        <SimpleGrid columns={3} gap="4">
          <TextField label="Size" value={values.size} onChange={set('size')} />
          <TextField label="Colour" value={values.color} onChange={set('color')} />
          <TextField label="Material" value={values.material} onChange={set('material')} />
        </SimpleGrid>
      ) : (
        <HStack>
          <Button variant="ghost" size="sm" h="40px" onClick={() => setShowMore(true)}>
            <Text>Add size, colour or material</Text>
          </Button>
        </HStack>
      )}
    </FormModal>
  )
}
