
function xDataCart() {
  const Request = window.qumra.storeGate
  const schema = {
    removeCartItem: `mutation removeCartItem($data: RemoveCartItemInput!) {
  removeCartItem(data: $data) {
    data {
      _id
      app
      items {
        productId
        _id
        variantId
        productData {
          title
          slug
          app
          image {
            _id
            fileUrl
          }
          price
        }
        variantData {
          compareAtPrice
          options {
            _id
            label
            option {
              _id
              name
            }
          }
          price
        }
        quantity
        price
        compareAtPrice
        totalPrice
        totalCompareAtPrice
        totalSavings
      }
      deviceId
      sessionId
      status
      totalQuantity
      totalPrice
      totalCompareAtPrice
      totalSavings
      isFastOrder
    }
    success
    message
  }
}
  `,
    updateCartItem: `mutation UpdateCartItem($data: updateCartItemInput!) {
  updateCartItem(data: $data) {
    success
    message
    data {
      _id
      app
      items {
        productId
        _id
        variantId
        productData {
          title
          slug
          app
          image {
            fileUrl
            _id
          }
          price
        }
        variantData {
          price
          compareAtPrice
          options {
            label
            _id
            option {
              _id
              name
            }
          }
        }
        quantity
        price
        compareAtPrice
        totalPrice
        totalCompareAtPrice
        totalSavings
      }
      deviceId
      sessionId
      status
      totalQuantity
      totalPrice
      totalCompareAtPrice
      totalSavings
      isFastOrder
    }
  }
}`,
    createCheckoutToken: `mutation UpdateCartItem($input: CreateCheckoutTokenInput!) {
  createCheckoutToken(input: $input) {
    success
    message
    encryptionKey
    url
  }
}`,
  }
  const updateTimers = {};
  const localQuantities = {};

  function debounceUpdateCartItem(id) {
    if (updateTimers[id]) clearTimeout(updateTimers[id]);
    updateTimers[id] = setTimeout(() => {
      const quantity = localQuantities[id];
      updateLoading("cart", true);
      Request(schema.updateCartItem, { data: { itemId: id, quantity } })
        .then((res) => {
          if (res?.updateCartItem?.success) {
            updateCart(res.updateCartItem.data);
            showToast(res.updateCartItem.message || "تم تحديث الكمية بنجاح");
          } else {
            showToast(
              res?.updateCartItem?.message || "تعذر تحديث الكمية",
              "error"
            );
          }
        })
        .catch(() => showToast("حدث خطأ أثناء تحديث الكمية", "error"))
        .finally(() => updateLoading("cart", false));
    }, 500);
  }

  function updateFrontendQuantity(id, quantity) {
    const item = globals.cart.items.find((i) => i._id === id);
    if (item) item.quantity = quantity;
  }

  return {
    clearCartItem(id) {
      updateLoading("cart", true);
      Request(schema.removeCartItem, { data: { itemId: id } })
        .then((res) => {
          if (res?.removeCartItem?.success) {
            updateCart(res.removeCartItem.data);
            showToast(res.removeCartItem.message || "تم حذف المنتج من السلة");
          } else {
            showToast(
              res?.removeCartItem?.message || "تعذر حذف المنتج",
              "error"
            );
          }
        })
        .catch(() => showToast("حدث خطأ أثناء حذف المنتج", "error"))
        .finally(() => updateLoading("cart", false));
    },

    decreaseCartItem(id, currentQuantity) {
      if (this.productQuantity <= (product?.minQuantity || 1)) {
        showToast(`الحد الادني لكمية المنتج هو ${product?.minQuantity || 1}`, "error");
        return;
      }
      if (!(id in localQuantities)) localQuantities[id] = currentQuantity;
      if (localQuantities[id] > 1) {
        localQuantities[id]--;
        updateFrontendQuantity(id, localQuantities[id]);
        debounceUpdateCartItem(id);
      }
    },

    increaseCartItem(id, currentQuantity) {
      const max = this.product?.quantity;
      if (this.productQuantity >= max) {
        showToast("لا تتوفر كمية أكثر من هذا المنتج", "error");
        return;
      }
      if (!(id in localQuantities)) localQuantities[id] = currentQuantity;
      localQuantities[id]++;
      updateFrontendQuantity(id, localQuantities[id]);
      debounceUpdateCartItem(id);
    },

    checkout() {
      updateLoading("checkout", true);
      window.qumra
        .checkout()
        .then(() => {
          showToast("جارٍ تحويلك لصفحة الدفع...", "success");
        })
        .catch(() => {
          showToast("حدث خطأ أثناء بدء عملية الدفع", "error");
        })
        .finally(() => updateLoading("checkout", false));
    },
  };
}

window.xDataCart = xDataCart;