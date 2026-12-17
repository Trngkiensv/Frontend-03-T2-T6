import { useState } from "react";
import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext";
import { formatPrice } from "../utils/format";

export default function CompareProducts() {
  const { products, error, removeProduct, clearProducts } = useCompare();
  const [actionError, setActionError] = useState("");

  const handleRemove = (id: number) => {
    try {
      setActionError("");
      removeProduct(id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Không thể xóa sản phẩm");
    }
  };

  const handleClear = () => {
    try {
      setActionError("");
      clearProducts();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Không thể xóa danh sách");
    }
  };

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">So sánh sản phẩm ({products.length}/3)</h1>
        <div className="d-flex gap-2">
          <Link to="/products" className="btn btn-outline-dark">Chọn sản phẩm</Link>
          {(products.length > 0 || error) && (
            <button type="button" className="btn btn-outline-danger" onClick={handleClear}>
              Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {(error || actionError) && (
        <div className="alert alert-danger" role="alert">{actionError || error}</div>
      )}

      {products.length === 0 && !error ? (
        <p>Chưa có sản phẩm nào để so sánh. Hãy chọn tối đa 3 sản phẩm.</p>
      ) : products.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <caption>Thông tin các sản phẩm đã chọn để so sánh</caption>
            <thead>
              <tr>
                <th scope="col">Thông tin</th>
                {products.map((product) => (
                  <th scope="col" key={product.id} style={{ minWidth: 200 }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="img-fluid d-block mb-2"
                      style={{ width: 160, height: 120, objectFit: "contain" }}
                    />
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                    <div className="mt-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemove(product.id)}
                        aria-label={`Bỏ ${product.name} khỏi so sánh`}
                      >
                        Xóa
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Giá</th>
                {products.map((product) => <td key={product.id}>{formatPrice(product.price)}</td>)}
              </tr>
              <tr>
                <th scope="row">Thương hiệu</th>
                {products.map((product) => <td key={product.id}>{product.brand || "Chưa có"}</td>)}
              </tr>
              <tr>
                <th scope="row">Kiểu dáng</th>
                {products.map((product) => <td key={product.id}>{product.shape || "Chưa có"}</td>)}
              </tr>
              <tr>
                <th scope="row">Loại gọng</th>
                {products.map((product) => <td key={product.id}>{product.frameType || "Chưa có"}</td>)}
              </tr>
              <tr>
                <th scope="row">Đánh giá</th>
                {products.map((product) => (
                  <td key={product.id}>
                    {product.ratingAverage != null ? `${product.ratingAverage}/5` : "Chưa có"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </main>
  );
}
