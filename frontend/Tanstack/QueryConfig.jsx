import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const QueryConfig = () => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
  });
  const [selectedProductID, setSelectedProductID] = useState(null);
  const [isShowForm, setIsShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await fetch("/api/products/", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Product is not getting!");
      }
      return response.json();
    },
  });

  const { mutateAsync } = useMutation({
    mutationKey: ["product", "name", "price", "description"],
    mutationFn: async (newProduct) => {
      try {
        const response = await fetch("/api/products/", {
          method: "POST",
          headers: { "Content-type": "application/json" },
          body: JSON.stringify({
            name: newProduct.name,
            price: newProduct.price,
            description: newProduct.description,
          }),
        });

        setName("");
        setPrice("");
        setDescription("");

        if (!response.ok) {
          const result = await response.json();
          console.log(result);
          console.log(result.data);
        }
      } catch (error) {
        console.log("Product is not added!");
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const { mutate: deleteProduct } = useMutation({
    mutationFn: async (pid) => {
      try {
        const response = await fetch(`/api/products/`, {
          method: "DELETE",
          headers: { "Content-type": "application/json" },
          body: JSON.stringify({ id: pid }),
        });

        if (!response.ok) {
          const result = response.json();
          console.log(result);
        }
      } catch (error) {
        console.log("error in deleting!");
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const { mutate: updateProduct, isPending } = useMutation({
    mutationFn: async (pid) => {
      const response = await fetch("api/products/", {
        method: "PUT",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          price: formData.price,
          description: formData.description,
          productID: pid,
        }),
      });

      if (!response.ok) {
        throw new Error("update product have issue!");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setFormData({ name: "", price: "", description: "" });
      setSelectedProductID(null);
      setIsShowForm(false);
    },

    onError: (error) => {
      console.log("Update failed!", error);
    },
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleUpdate(product) {
    setSelectedProductID(selectedProductID === product.id ? null : product.id);
    setIsShowForm(true);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
    });
  }

  if (isLoading) {
    return <h1>loading...</h1>;
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutateAsync({ name, price, description });
        }}
      >
        <input
          type="text"
          placeholder="Product name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Product price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <input
          type="text"
          placeholder="Product description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button>Add Product</button>
      </form>
      {data.map((product) => {
        return (
          <div key={product.id}>
            <h1>{product.name}</h1>
            <button onClick={() => deleteProduct(product.id)}>
              Delete {product.name}
            </button>
            <button onClick={() => handleUpdate(product)}>
              update {product.name}
            </button>
            {selectedProductID === product.id && isShowForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProduct(product.id);
                }}
              >
                <input
                  type="text"
                  placeholder="Update Product Name"
                  value={formData.name}
                  name="name"
                  onChange={(e) => handleChange(e)}
                />
                <input
                  type="text"
                  placeholder="Update Product Price"
                  value={formData.price}
                  name="price"
                  onChange={(e) => handleChange(e)}
                />
                <input
                  type="text"
                  placeholder="Update Product Description"
                  value={formData.description}
                  name="description"
                  onChange={(e) => handleChange(e)}
                />
                <button>{isPending ? "Updating..." : "Update Product"}</button>
              </form>
            )}
            <h3>{product.price}</h3>
            <p>{product.description}</p>
          </div>
        );
      })}
    </div>
  );
};

export default QueryConfig;
