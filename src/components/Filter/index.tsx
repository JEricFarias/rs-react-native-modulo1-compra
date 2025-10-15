import { FilterStatus } from "@/types/FilterStatus";
import { TouchableOpacity, TouchableOpacityProps, Text } from "react-native";
import { styles } from "./styles";
import { StatusIcon } from "@/components/StatusIcon";

type FilterProps = TouchableOpacityProps & {
  status: FilterStatus;
  isActive?: boolean;
};

export function Filter({ status, isActive = true, ...rest }: FilterProps) {
  return (
    <TouchableOpacity
      style={[styles.container, { opacity: isActive ? 0.5 : 1 }]}
      disabled={isActive}
      {...rest}
    >
      <StatusIcon status={status} />
      <Text style={styles.title}>
        {status === FilterStatus.DONE ? "Comprados" : "Pendentes"}
      </Text>
    </TouchableOpacity>
  );
}
