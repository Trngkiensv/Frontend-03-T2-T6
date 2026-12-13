import { Link } from "react-router-dom";
import "./CategoryNav.css";

export default function CategoryNav() {
  return (
    <nav className="category-nav">
      <div className="container d-flex flex-wrap gap-3 py-2">
        <div className="dropdown">
          <button
            id="gender-menu"
            className="btn dropdown-toggle category-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Giới tính
          </button>

          <ul className="dropdown-menu" aria-labelledby="gender-menu">
            <li><Link className="dropdown-item" to="/categories/male">Nam</Link></li>
            <li><Link className="dropdown-item" to="/categories/female">Nữ</Link></li>
            <li><Link className="dropdown-item" to="/categories/unisex">Unisex</Link></li>
            <li><Link className="dropdown-item" to="/categories/kids">Trẻ em</Link></li>
          </ul>
        </div>

        <div className="dropdown">
          <button
            id="shape-menu"
            className="btn dropdown-toggle category-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Kiểu dáng
          </button>

          <ul className="dropdown-menu" aria-labelledby="shape-menu">
            <li><Link className="dropdown-item" to="/categories/square">Vuông</Link></li>
            <li><Link className="dropdown-item" to="/categories/rectangle">Chữ nhật</Link></li>
            <li><Link className="dropdown-item" to="/categories/round">Tròn</Link></li>
            <li><Link className="dropdown-item" to="/categories/browline">Browline</Link></li>
            <li><Link className="dropdown-item" to="/categories/oval">Oval</Link></li>
            <li><Link className="dropdown-item" to="/categories/polygon">Đa giác</Link></li>
            <li><Link className="dropdown-item" to="/categories/cat-eye">Mắt mèo</Link></li>
            <li><Link className="dropdown-item" to="/categories/aviator">Phi công</Link></li>
            <li><Link className="dropdown-item" to="/categories/sport">Thể thao</Link></li>
          </ul>
        </div>

        <div className="dropdown">
          <button
            id="frame-menu"
            className="btn dropdown-toggle category-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Loại gọng
          </button>

          <ul className="dropdown-menu" aria-labelledby="frame-menu">
            <li><Link className="dropdown-item" to="/categories/full-rim">Nguyên khung</Link></li>
            <li><Link className="dropdown-item" to="/categories/semi-rimless">Xẻ cước</Link></li>
            <li><Link className="dropdown-item" to="/categories/rimless">Bắt ốc</Link></li>
            <li><Link className="dropdown-item" to="/categories/clip-on">Clip-on</Link></li>
          </ul>
        </div>

        <div className="dropdown">
          <button
            id="brand-menu"
            className="btn dropdown-toggle category-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Thương hiệu
          </button>

          <ul className="dropdown-menu" aria-labelledby="brand-menu">
            <li><Link className="dropdown-item" to="/categories/Bolon">Bolon</Link></li>
            <li><Link className="dropdown-item" to="/categories/Molsion">Molsion</Link></li>
            <li><Link className="dropdown-item" to="/categories/Ray-ban">Ray-ban</Link></li>
            <li><Link className="dropdown-item" to="/categories/Prada">Prada</Link></li>
            <li><Link className="dropdown-item" to="/categories/Oakley">Oakley</Link></li>
            <li><Link className="dropdown-item" to="/categories/Armani-Exchange">Armani Exchange</Link></li>
          </ul>
        </div>
      </div>
    </nav>
  );
}