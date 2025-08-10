document.addEventListener("DOMContentLoaded", () => {
	(document?.getElementById('spinner-container')).style.display = 'none';
});
function GlobalState() {
	const config = window.qumra || {};

	return {
		...__qumra__,
		globalLoading: {
			page: false,
			cart: false,
			checkout: false,
			addToCart: false,
			buyNow: false,
		},
		setSearch(q) {
			this.globalLoading.page = true;
			this.context.search = q;
			window.location.href = `/search?q=${encodeURIComponent(q)}`;
		},
		updateLoading(type, value) {
			this.globalLoading[type] = value;
		},
		updateCartItem(id, item) {
			// const item = this?.globals?.cart?.items?.find(i => i._id === id);
			if (item) item = item
		},
		showToast(message, type = "success") {
			Toastify({
				text: message,
				duration: 3000,
				close: true,
				gravity: "top", 
				position: "right", 
				stopOnFocus: true,
				style: {
					background: type === "success" ? "linear-gradient(to right, #00b09b, #96c93d)"
						: "linear-gradient(to right, #ff5f6d, #ffc371)",
				},
			}).showToast();
		},
		updateCart(data) {
			this.globals.cart = data;
		},
		modal: {
			open: false,
			type: "",
		},
		toggleModal(type, open) {
			this.modal = {
				open: open !== undefined ? open : !this.modal.open,
				type: type,
			}
		},
		init() {
			window.toggleModal = this.toggleModal.bind(this);
			window.updateCart = this.updateCart.bind(this);
			window.updateCartItem = this.updateCartItem.bind(this);
			window.updateLoading = this.updateLoading.bind(this);
			window.setSearch = this.setSearch.bind(this);
			window.updateLoading = this.updateLoading.bind(this);
			window.globalLoading = this.globalLoading;
			window.globals = this.globals;
			window.context = this.context;
			window.showToast = this.showToast.bind(this);

		},
	};
}
window.GlobalState = GlobalState();

document.addEventListener("DOMContentLoaded", () => {
	const loginElements = document.getElementsByClassName("login");
	const logoutElements = document.getElementsByClassName("logout");

	Array.from(loginElements).forEach((el) => {
		el.addEventListener("click", () => {
			window.qumra?.login?.();
		});
	});

	Array.from(logoutElements).forEach((el) => {
		el.addEventListener("click", () => {
			window.qumra?.logout?.();
		});
	});
});
