
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";

const GREEN = "#00843D";
const DARK_GREEN = "#006B32";
const LIGHT_GREEN = "#EAF7EF";

// ENDEREÇO DA API
const API_URL = "http://127.0.0.1:8000";

// TIPO DOS LIVROS
type Livro = {
  id: number;
  titulo: string;
  autor: string;
  ano: number;
  categoria: string;
};

export default function App() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // BUSCAR LIVROS NA API
  async function carregarLivros() {
    try {
      setCarregando(true);
      setErro("");

      const resposta = await fetch(`${API_URL}/livros`);

      if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
      }

      const dados = await resposta.json();

      const lista = Array.isArray(dados)
        ? dados
        : dados.livros;

      if (!Array.isArray(lista)) {
        throw new Error("Formato de resposta inválido.");
      }

      setLivros(lista);

    } catch (error) {
      console.error("Erro ao carregar livros:", error);
      setErro("Não foi possível conectar à API.");
      setLivros([]);

    } finally {
      setCarregando(false);
    }
  }

  // EXECUTAR QUANDO ABRIR O APLICATIVO
  useEffect(() => {
    carregarLivros();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* CABEÇALHO */}
          <View style={styles.header}>
            <View>
              <Text style={styles.logo}>IFMA</Text>
              <Text style={styles.title}>
                Biblioteca IFMA
              </Text>
              <Text style={styles.subtitle}>
                Seu conhecimento começa aqui
              </Text>
            </View>

            <View style={styles.notification}>
              <Text style={styles.notificationIcon}>🔔</Text>
            </View>
          </View>

          {/* PESQUISA */}
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchText}>
              Pesquisar livros, autores, temas...
            </Text>
          </View>

          {/* BANNER */}
          <View style={styles.banner}>
            <View style={styles.bannerTextArea}>
              <Text style={styles.bannerTitle}>
                Explore nossa biblioteca
              </Text>

              <Text style={styles.bannerSubtitle}>
                Milhares de títulos disponíveis para você!
              </Text>

              <TouchableOpacity
                style={styles.bannerButton}
                onPress={carregarLivros}
              >
                <Text style={styles.bannerButtonText}>
                  Atualizar acervo
                </Text>
              </TouchableOpacity>
            </View>

            <Image
              source={{
                uri: "https://cdn-icons-png.flaticon.com/512/2232/2232688.png",
              }}
              style={styles.bannerImage}
            />
          </View>

          {/* TÍTULO DOS LIVROS */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Livros em destaque
            </Text>

            <Text style={styles.seeAll}>
              {livros.length} livros
            </Text>
          </View>

          {/* CATEGORIAS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            <Text style={[styles.category, styles.categoryActive]}>
              Todos
            </Text>

            <Text style={styles.category}>Tecnologia</Text>
            <Text style={styles.category}>Educação</Text>
            <Text style={styles.category}>Ciências</Text>
            <Text style={styles.category}>Gestão</Text>
          </ScrollView>

          {/* CARREGANDO */}
          {carregando && (
            <View style={styles.loading}>
              <ActivityIndicator
                size="large"
                color={GREEN}
              />

              <Text style={styles.loadingText}>
                Carregando livros...
              </Text>
            </View>
          )}

          {/* MENSAGEM DE ERRO */}
          {!carregando && erro !== "" && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {erro}
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={carregarLivros}
              >
                <Text style={styles.retryText}>
                  Tentar novamente
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* NENHUM LIVRO */}
          {!carregando &&
            erro === "" &&
            livros.length === 0 && (
              <Text style={styles.emptyText}>
                Nenhum livro encontrado.
              </Text>
            )}

          {/* LIVROS RECEBIDOS DA API */}
          {!carregando &&
            erro === "" &&
            livros.map((livro) => (
              <BookCard
                key={livro.id}
                livro={livro}
              />
            ))}

        </ScrollView>

        {/* MENU INFERIOR */}
        <View style={styles.bottomNav}>
          <NavItem icon="🏠" label="Início" active />
          <NavItem icon="📖" label="Meus Livros" />
          <NavItem icon="✍️" label="Empréstimos" />
          <NavItem icon="👤" label="Perfil" />
        </View>

      </View>
    </SafeAreaView>
  );
}

// CARTÃO DOS LIVROS
type BookCardProps = {
  livro: Livro;
};

function BookCard({ livro }: BookCardProps) {
  return (
    <View style={styles.bookCard}>

      <Image
        source={{
          uri: "https://cdn-icons-png.flaticon.com/512/2232/2232688.png",
        }}
        style={styles.bookImage}
      />

      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>
          {livro.titulo}
        </Text>

        <Text style={styles.bookAuthor}>
          {livro.autor}
        </Text>

        <Text style={styles.available}>
          {livro.ano} • {livro.categoria}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>

    </View>
  );
}

// MENU INFERIOR
type NavItemProps = {
  icon: string;
  label: string;
  active?: boolean;
};

function NavItem({
  icon,
  label,
  active = false,
}: NavItemProps) {
  return (
    <TouchableOpacity style={styles.navItem}>
      <Text
        style={[
          styles.navIcon,
          active && styles.navIconActive,
        ]}
      >
        {icon}
      </Text>

      <Text
        style={[
          styles.navLabel,
          active && styles.navLabelActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ESTILOS
const styles = StyleSheet.create({

  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 110,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  logo: {
    fontSize: 22,
    fontWeight: "900",
    color: DARK_GREEN,
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: GREEN,
  },

  subtitle: {
    fontSize: 15,
    color: "#666666",
    marginTop: 3,
  },

  notification: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  notificationIcon: {
    fontSize: 22,
  },

  searchBox: {
    height: 58,
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 26,
  },

  searchIcon: {
    fontSize: 22,
    marginRight: 10,
  },

  searchText: {
    fontSize: 16,
    color: "#888888",
  },

  banner: {
    backgroundColor: GREEN,
    borderRadius: 18,
    padding: 20,
    minHeight: 180,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  bannerTextArea: {
    flex: 1,
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    width: 190,
  },

  bannerSubtitle: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
    width: 190,
    lineHeight: 23,
  },

  bannerButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 18,
  },

  bannerButtonText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
  },

  bannerImage: {
    width: 125,
    height: 125,
    resizeMode: "contain",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111111",
  },

  seeAll: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "800",
  },

  categoryScroll: {
    marginBottom: 18,
  },

  category: {
    backgroundColor: "#EFEFEF",
    color: "#555555",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    fontSize: 15,
    fontWeight: "600",
    marginRight: 10,
  },

  categoryActive: {
    backgroundColor: GREEN,
    color: "#FFFFFF",
  },

  bookCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    minHeight: 118,
  },

  bookImage: {
    width: 82,
    height: 82,
    borderRadius: 12,
    marginRight: 16,
    resizeMode: "contain",
  },

  bookInfo: {
    flex: 1,
  },

  bookTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
  },

  bookAuthor: {
    fontSize: 14,
    color: "#666666",
    marginTop: 5,
  },

  available: {
    fontSize: 14,
    color: GREEN,
    fontWeight: "600",
    marginTop: 8,
  },

  arrow: {
    fontSize: 40,
    color: GREEN,
    fontWeight: "300",
    marginLeft: 8,
  },

  loading: {
    alignItems: "center",
    padding: 25,
  },

  loadingText: {
    color: GREEN,
    marginTop: 10,
    fontSize: 15,
  },

  errorBox: {
    backgroundColor: "#FDECEC",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 18,
  },

  errorText: {
    color: "#B00020",
    fontSize: 15,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: GREEN,
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  emptyText: {
    textAlign: "center",
    color: "#666666",
    padding: 25,
  },

  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E2E2",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 8,
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 80,
  },

  navIcon: {
    fontSize: 28,
    color: "#666666",
  },

  navIconActive: {
    color: GREEN,
  },

  navLabel: {
    fontSize: 12,
    color: "#555555",
    marginTop: 4,
  },

  navLabelActive: {
    color: GREEN,
    fontWeight: "900",
  },

});
