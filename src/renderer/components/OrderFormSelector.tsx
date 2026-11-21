import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, DatePicker, Form, InputNumber, Select } from 'antd';
import { GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE } from '../../main/models/product.model';
import utils from '../utils/util';

const OrderFormSelector = ({
  orderForm,
  allOrderStatus,
  allProductsForOrder,
}) => {
  const handleProductChange = (productId, fieldName) => {
    const selectedProduct = allProductsForOrder.find((p) => p.id === productId);
    if (selectedProduct) {
      const currentProducts = orderForm.getFieldValue('products') || [];
      currentProducts[fieldName].precioVenta = selectedProduct.precioVenta || 0;
      orderForm.setFieldsValue({ products: currentProducts });
    }
  };

  return (
    <>
      <Form.Item
        name="fechaVenta"
        label="Fecha de Venta"
        rules={[{ required: true, message: 'Por favor, selecciona la fecha' }]}
      >
        <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
      </Form.Item>

      <Form.Item
        name="status"
        label="Estado"
        rules={[{ required: true, message: 'Por favor selecciona el estado' }]}
      >
        <Select
          options={allOrderStatus.map((status) => ({
            value: status.id,
            label: status.status,
          }))}
        />
      </Form.Item>

      <Form.List name="products">
        {(fields, { add, remove }) => (
          <>
            <label
              style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}
            >
              Productos
            </label>

            {fields.map(({ key, name, ...restField }) => (
              <div
                key={key}
                style={{
                  display: 'flex',
                  marginBottom: 8,
                  gap: '8px',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <Form.Item
                  {...restField}
                  name={[name, 'productId']}
                  rules={[
                    { required: true, message: 'Selecciona un producto' },
                  ]}
                  style={{ marginBottom: 0, flex: 1 }}
                >
                  <Select
                    showSearch
                    placeholder="Selecciona producto..."
                    optionFilterProp="children"
                    style={{ width: '100%' }}
                    onChange={(value) => handleProductChange(value, name)}
                    filterOption={(input, option) =>
                      (option?.label ?? '')
                        .toUpperCase()
                        .includes(input.toUpperCase())
                    }
                    options={allProductsForOrder.map((product) => ({
                      value: product.id,
                      label: `${GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE(product)} (${
                        product.precioVenta
                          ? `${product.precioVenta} €`
                          : 'Sin Precio'
                      })`,
                    }))}
                  />
                </Form.Item>

                <Form.Item
                  {...restField}
                  name={[name, 'cantidad']}
                  rules={[{ required: true, message: 'Indica cantidad' }]}
                  style={{ marginBottom: 0, width: '90px' }}
                >
                  <InputNumber
                    min={1}
                    placeholder="Cant."
                    style={{ width: '100%' }}
                  />
                </Form.Item>

                <Form.Item
                  {...restField}
                  name={[name, 'precioVenta']}
                  rules={[{ required: true, message: 'Indica precio' }]}
                  style={{ marginBottom: 0, width: '130px' }}
                >
                  <InputNumber
                    min={0}
                    step={0.01}
                    precision={2}
                    addonAfter="€"
                    stringMode
                    formatter={utils.priceInputFormatter}
                    parser={utils.priceInputParser}
                    placeholder="Precio"
                    style={{ width: '100%' }}
                  />
                </Form.Item>

                {/* Botón para eliminar la fila */}
                {fields.length > 1 ? (
                  <MinusCircleOutlined
                    onClick={() => remove(name)}
                    style={{
                      color: 'red',
                      fontSize: '18px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  />
                ) : (
                  <div style={{ width: '18px' }} /> // Espaciador para que no salte si solo hay 1 fila
                )}
              </div>
            ))}

            <Form.Item>
              <Button
                type="dashed"
                onClick={() => add({ cantidad: 1, precioVenta: 0 })}
                block
                icon={<PlusOutlined />}
                style={{ marginTop: 4 }}
              >
                Añadir otro producto
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>
    </>
  );
};

export default OrderFormSelector;
