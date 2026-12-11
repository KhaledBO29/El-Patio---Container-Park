import { expect, test } from '@playwright/test'

test('client pages and reservation entry point load', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /La noche se vive en el Patio/i })).toBeVisible()
  await page.getByRole('link', { name: /Reservar una mesa/i }).click()
  await expect(page.getByRole('heading', { name: /Guarda tu lugar/i })).toBeVisible()
  await expect(page.getByText('Central / Tarima')).toBeVisible()
})

test('admin can change a reservation state', async ({ page }) => {
  await page.goto('/admin/reservas')
  await expect(page.getByText('PATIO-101')).toBeVisible()
  await page.getByLabel('Estado PATIO-101').selectOption('En mesa')
  await expect(page.getByText('En mesa').first()).toBeVisible()
})

test('visitor creates a local request and receives a QR pass', async ({ page }) => {
  await page.goto('/reservar')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByPlaceholder('Tu nombre').fill('Invitada Demo')
  await page.getByPlaceholder('+57 300 000 0000').fill('+57 300 000 0000')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: /Solicitar reserva/i }).click()
  await expect(page.locator('.pass-code')).toHaveText('PATIO-104')
  await expect(page.locator('.pass-qr svg')).toBeVisible()
  await expect(page.getByText('Pendiente de confirmación')).toBeVisible()
})
