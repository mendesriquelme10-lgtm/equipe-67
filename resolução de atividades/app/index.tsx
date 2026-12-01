import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CartaoIndicador } from "../components/CartaoIndicador";
import { INDICADORES } from "../src/dominio";

export default function Index() {
  const [somenteAtencao, setSomenteAtencao] = useState<boolean>(false);
  const indicadoresVisiveis = somenteAtencao
    ? INDICADORES.filter((indicador) => indicador.situacao === "atencao")
    : INDICADORES;

  function alternarFiltro(): void { setSomenteAtencao((valorAtual) => !valorAtual); }

  return (
    <SafeAreaView style={styles.tela}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.marca}>IFMA · PROTÓTIPO DIDÁTICO</Text>
        <View style={styles.cabecalho}>
          <View style={styles.textosCabecalho}>
            <Text style={styles.titulo}>Painel EDA</Text>
            <Text style={styles.introducao}>Indicadores simulados de permanência estudantil.</Text>
            <Text style={styles.aviso}>DADOS FICTÍCIOS E AGREGADOS · Não representam uma turma real.</Text>
          </View>
          <Image
            source={require("../assets/images/painel-didatico.png")}
            style={styles.imagemPainel}
            resizeMode="cover"
            accessible={false}
          />
        </View>

        <View style={styles.controles}>
          <Pressable
            onPress={alternarFiltro}
            accessibilityRole="button"
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              somenteAtencao
                ? "Desativar filtro somente atenção"
                : "Ativar filtro somente atenção"
            }
            accessibilityHint="Alterna os indicadores exibidos"
            accessibilityState={{ selected: somenteAtencao }}
            hitSlop={4}
            style={({ pressed }) => [
              styles.botao,
              somenteAtencao && styles.botaoAtivo,
              pressed && styles.botaoPressionado,
            ]}
          >
            <Text style={[styles.textoBotao, somenteAtencao && styles.textoBotaoAtivo]}>
              {somenteAtencao ? "Mostrar todos" : "Somente atenção"}
            </Text>
          </Pressable>
          <View style={styles.resumo}>
            <Text accessibilityLiveRegion="polite" style={styles.estadoFiltro}>
              Filtro: {somenteAtencao ? "somente atenção" : "todos"}
            </Text>
            <Text style={styles.contagem}>{indicadoresVisiveis.length} exibidos</Text>
          </View>
        </View>

        <View style={styles.lista}>
          {indicadoresVisiveis.map((indicador) => (
            <CartaoIndicador key={indicador.id} indicador={indicador} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#F8FAFC" },
  conteudo: { padding: 20, paddingBottom: 36, width: "100%", maxWidth: 720, alignSelf: "center" },
  marca: { color: "#B91C1C", fontSize: 12, fontWeight: "700" },
  cabecalho: { alignItems: "center", flexDirection: "row", gap: 16, marginTop: 6 },
  textosCabecalho: { flex: 1 },
  imagemPainel: { width: 88, height: 88, borderRadius: 12, backgroundColor: "#DCFCE7" },
  titulo: { color: "#166534", fontSize: 30, fontWeight: "800" },
  introducao: { color: "#334155", fontSize: 16, lineHeight: 23, marginTop: 8 },
  aviso: { color: "#64748B", fontSize: 12, lineHeight: 18, marginTop: 8 },
  controles: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "space-between", marginTop: 20 },
  botao: { backgroundColor: "#FFFFFF", borderColor: "#166534", borderRadius: 12, borderWidth: 2, minHeight: 48, minWidth: 48, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 10 },
  botaoAtivo: { backgroundColor: "#166534" },
  botaoPressionado: { backgroundColor: "#DCFCE7", borderColor: "#0F5132" },
  textoBotao: { color: "#166534", fontSize: 14, fontWeight: "700" },
  textoBotaoAtivo: { color: "#FFFFFF" },
  resumo: { alignItems: "flex-end" },
  estadoFiltro: { color: "#334155", fontSize: 13, fontWeight: "700" },
  contagem: { color: "#64748B", fontSize: 14 },
  lista: { marginTop: 16 },
});
