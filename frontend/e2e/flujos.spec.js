import { test, expect } from '@playwright/test';

const SHOTS = 'e2e/capturas';

test('E2E01 - Inicio muestra categorías y destacados', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /cuidado de tus animales/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Categorías' })).toBeVisible();
  await expect(page.locator('.producto-card').first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/01-inicio-escritorio.png`, fullPage: true });
});

test('E2E02 - Catálogo filtra por búsqueda', async ({ page }) => {
  await page.goto('/catalogo');
  await page.getByLabel('Buscar producto').fill('Purina');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.locator('.producto-card')).toHaveCount(2);
  await page.screenshot({ path: `${SHOTS}/02-catalogo-busqueda.png`, fullPage: true });
});

test('E2E03 - Cliente agrega al carrito y confirma un pedido', async ({ page }) => {
  await page.goto('/producto/3');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ivermectina 1%');
  await page.screenshot({ path: `${SHOTS}/03-detalle-producto.png`, fullPage: true });
  await page.getByRole('button', { name: /Agregar al carrito/ }).click();
  await page.getByRole('link', { name: 'Ir al carrito' }).click();
  // Validación en cliente: enviar vacío muestra errores
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await expect(page.getByText('Escribe tu nombre (mínimo 3 letras).')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/04-carrito-validacion.png`, fullPage: true });
  await page.getByLabel('Nombre completo').fill('Carlos Ramírez');
  await page.getByLabel('Celular').fill('3001112233');
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await expect(page.getByRole('heading', { name: /Pedido #\d+ recibido/ })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/05-pedido-confirmado.png`, fullPage: true });
});

test('E2E04 - Login incorrecto muestra error y el correcto abre el panel', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo').fill('admin@farmanimal.com');
  await page.getByLabel('Contraseña').fill('equivocada');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('alert')).toContainText('Credenciales incorrectas');
  await page.screenshot({ path: `${SHOTS}/06-login-error.png` });
  await page.getByLabel('Contraseña').fill('Admin123*');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: 'Panel de administración' })).toBeVisible();
  await expect(page.getByText('Carlos Ramírez')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/07-panel-admin.png`, fullPage: true });
});

test('E2E05 - Administrador crea un producto desde el formulario', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo').fill('admin@farmanimal.com');
  await page.getByLabel('Contraseña').fill('Admin123*');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.getByRole('link', { name: /Nuevo producto/ }).click();
  await page.getByLabel('Nombre *').fill('Vacuna Triple Bovina');
  await page.getByLabel('Categoría *').selectOption({ label: 'Medicamentos bovinos' });
  await page.getByLabel('Presentación / gramaje').fill('Frasco 50 ml');
  await page.getByLabel('Dosis').fill('5 cm por animal');
  await page.getByLabel('Precio (COP) *').fill('38000');
  await page.getByLabel('Stock *').fill('20');
  await page.screenshot({ path: `${SHOTS}/08-formulario-producto.png`, fullPage: true });
  await page.getByRole('button', { name: /Guardar/ }).click();
  await expect(page.getByRole('cell', { name: /Vacuna Triple Bovina/ })).toBeVisible();
});

test('E2E06 - Diseño responsivo en celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/09-inicio-movil.png`, fullPage: true });
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await expect(page.getByRole('link', { name: 'Catálogo', exact: true })).toBeVisible();
  await page.goto('/catalogo');
  await page.screenshot({ path: `${SHOTS}/10-catalogo-movil.png` });
});

test('E2E07 - En celular el menú se cierra al elegir una opción', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await expect(page.locator('#menu')).toHaveClass(/show/);
  await page.getByRole('link', { name: 'Catálogo', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Catálogo' })).toBeVisible();
  await expect(page.locator('#menu')).not.toHaveClass(/show/);
});

test('E2E08 - Panel: ingreso de mercancía con ventana propia y detalle del pedido', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo').fill('admin@farmanimal.com');
  await page.getByLabel('Contraseña').fill('Admin123*');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  const fila = page.getByRole('row', { name: /Complejo B/ });
  const stockAntes = Number(await fila.getByRole('cell').nth(3).innerText());
  await fila.getByTitle('Ingresar mercancía').click();
  const dialogo = page.getByRole('dialog', { name: 'Ingreso de mercancía' });
  await expect(dialogo).toBeVisible();
  await dialogo.getByLabel('Unidades que ingresan').fill('0');
  await dialogo.getByRole('button', { name: 'Ingresar' }).click();
  await expect(dialogo.getByText('Escriba un número entero mayor que 0.')).toBeVisible();
  await dialogo.getByLabel('Unidades que ingresan').fill('5');
  await page.screenshot({ path: 'e2e/capturas/14-dialogo-mercancia.png' });
  await dialogo.getByRole('button', { name: 'Ingresar' }).click();
  await expect(dialogo).toBeHidden();
  await expect(fila.getByRole('cell').nth(3)).toHaveText(String(stockAntes + 5));
  // detalle del pedido creado en E2E03
  await page.getByRole('button', { name: /Ver productos del pedido/ }).first().click();
  await expect(page.getByRole('cell', { name: 'Ivermectina 1%' }).last()).toBeVisible();
  await page.getByRole('heading', { name: 'Pedidos' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'e2e/capturas/15-detalle-pedido.png' });
  // eliminar con confirmación propia y cancelar
  await page.getByRole('row', { name: /Purina Ganadina 40/ }).getByTitle('Eliminar').click();
  await expect(page.getByRole('dialog', { name: 'Eliminar producto' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
