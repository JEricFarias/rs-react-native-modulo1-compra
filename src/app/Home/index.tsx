import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { type ItemStorage, itemsStorage } from "@/storage/itemsStorage";

import { FilterStatus } from "@/types/FilterStatus";
import { Filter } from "@/components/Filter";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Item } from "@/components/Item";

import { styles } from "./styles";

const FILTER_STATUS: FilterStatus[] = [FilterStatus.DONE, FilterStatus.PENDING];

export default function Home() {
  const [filter, setFilter] = useState<FilterStatus>(FilterStatus.PENDING);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<ItemStorage[]>([]);

  const handleUpdateFilter = (status: FilterStatus) => setFilter(status);

  const handlerAddItem = async () => {
    if (!description.trim()) {
      return Alert.alert("Adicionar", "Informe o item que deseja adicionar.");
    }

    const newItem = {
      id: Math.random().toString(36).substring(2),
      description: description.trim(),
      status: FilterStatus.PENDING,
    } satisfies ItemStorage;

    await itemsStorage.add(newItem);

    Keyboard.dismiss();
    Alert.alert("Adicionado", `${newItem.description} foi adicionado a lista.`);
    setDescription("");

    if (filter === FilterStatus.DONE) setFilter(FilterStatus.PENDING);
    else getItemsByStatus();
  };

  async function getItemsByStatus() {
    try {
      const storedItems = await itemsStorage.getByStatus(filter);
      setItems(storedItems);
    } catch (error) {
      console.error("Erro ao obter os items:", error);
      Alert.alert("Error", "N'ao foi possivel carregar os itens.");
    }
  }

  async function handleRemoveItem(id: string) {
    await itemsStorage.remove(id);
    await getItemsByStatus();
  }

  function handleClearList() {
    if (items.length <= 0) return;

    Alert.alert(
      "Limpar",
      "Deseja remover todos os items da lista de compras?",
      [
        {
          text: "Não",
          style: "cancel",
        },
        {
          text: "Sim",
          onPress: () => onClear(),
        },
      ]
    );
  }

  async function onClear() {
    try {
      await itemsStorage.clear();
      setItems([]);
    } catch (error) {
      console.error("Erro ao limpar os items:", error);
      Alert.alert("Error", "Não foi possivel limpar os itens.");
    }
  }

  async function handlerToggleStatus(id: string) {
    const allItems = await itemsStorage.getAll();

    const updatedItems = allItems.map((item) => {
      return item.id === id
        ? {
            ...item,
            status:
              item.status === FilterStatus.PENDING
                ? FilterStatus.DONE
                : FilterStatus.PENDING,
          }
        : item;
    });

    await itemsStorage.save(updatedItems);
    getItemsByStatus();
  }

  useEffect(() => {
    getItemsByStatus();
  }, [filter]);

  return (
    <View style={styles.container}>
      <Image source={require("@/assets/logo.png")} style={styles.logo} />

      <View style={styles.form}>
        <Input
          value={description}
          placeholder="O que você precisa comprar?"
          onChangeText={setDescription}
        />
        <Button title="adicionar novo" onPress={handlerAddItem} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          {FILTER_STATUS.map((status, i) => (
            <Filter
              key={i}
              status={status}
              isActive={status === filter}
              onPress={() => handleUpdateFilter(status)}
            />
          ))}

          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearList}
          >
            <Text style={styles.clearText}>Limpar</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Item
              data={{
                status: item.status,
                description: item.description,
              }}
              onRemove={() => handleRemoveItem(item.id)}
              onStatus={() => handlerToggleStatus(item.id)}
            />
          )}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={() => (
            <Text style={styles.emptyList}>Nem um item disponivel.</Text>
          )}
        />
      </View>
    </View>
  );
}
