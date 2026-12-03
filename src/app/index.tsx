
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Platform,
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
  const [pesquisa, setPesquisa] = useState("");

  const [modalVisivel, setModalVisivel] = useState(false);
  const [livroEditando, setLivroEditando] = useState<number | null>(null);

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [ano, setAno] = useState("");
  const [categoria, setCategoria] = useState("");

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

  // ABRIR FORMULÁRIO PARA CADASTRAR
  function abrirCadastro() {
    setLivroEditando(null);
    setTitulo("");
    setAutor("");
    setAno("");
    setCategoria("");
    setModalVisivel(true);
  }

  // ABRIR FORMULÁRIO PARA EDITAR
  function abrirEdicao(livro: Livro) {
    setLivroEditando(livro.id);
    setTitulo(livro.titulo);
    setAutor(livro.autor);
    setAno(String(livro.ano));
    setCategoria(livro.categoria);
    setModalVisivel(true);
  }

  // CADASTRAR OU ATUALIZAR LIVRO NA API
  async function salvarLivro() {
    if (
      !titulo.trim() ||
      !autor.trim() ||
      !ano.trim() ||
      !categoria.trim()
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    const anoNumero = Number(ano);

    if (!Number.isInteger(anoNumero) || anoNumero < 0) {
      Alert.alert("Atenção", "Digite um ano válido.");
      return;
    }

    const dadosLivro = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      ano: anoNumero,
      categoria: categoria.trim(),
    };

    try {
      const editando = livroEditando !== null;

      const resposta = await fetch(
        editando
          ? `${API_URL}/livros/${livroEditando}`
          : `${API_URL}/livros`,
        {
          method: editando ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dadosLivro),
        }
      );

      if (!resposta.ok) {
        const mensagem = await resposta.text();
        throw new Error(
          mensagem || `Erro HTTP: ${resposta.status}`
        );
      }

      setModalVisivel(false);

      Alert.alert(
        "Sucesso",
        editando
          ? "Livro atualizado!"
          : "Livro cadastrado!"
      );

      await carregarLivros();
    } catch (error) {
      console.error("Erro ao salvar livro:", error);

      Alert.alert(
        "Erro",
        "Não foi possível salvar o livro. Confira se a API está funcionando."
      );
    }
  }


  
  // EXCLUIR LIVRO DA API
  
async function executarExclusao(livro: Livro) {
  try {
    const resposta = await fetch(
      `${API_URL}/livros/${livro.id}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(
        resultado.detail || "Erro ao excluir livro."
      );
    }

    await carregarLivros();

    Alert.alert("Sucesso", "Livro excluído com sucesso!");
  } catch (error) {
    console.error("Erro ao excluir:", error);

    Alert.alert(
      "Erro",
      error instanceof Error
        ? error.message
        : "Não foi possível excluir o livro."
    );
  }
}

async function excluirLivro(livro: Livro) {
  try {
    const resposta = await fetch(
      `${API_URL}/livros/${livro.id}`,
      {
        method: "DELETE",
      }
    );

    if (!resposta.ok) {
      throw new Error("Erro ao excluir livro");
    }

    setLivros((listaAtual) =>
      listaAtual.filter((item) => item.id !== livro.id)
    );

  } catch (erro) {
    console.error("Erro ao excluir livro:", erro);
  }
}

  // PESQUISAR LIVROS
  const livrosFiltrados = livros.filter((livro) => {
    const termo = pesquisa.toLowerCase().trim();

    return (
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo) ||
      livro.categoria.toLowerCase().includes(termo)
    );
  });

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
              <Text style={styles.notificationIcon}>
                🔔
              </Text>
            </View>
          </View>

          {/* PESQUISA */}
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>

            <TextInput
              style={styles.searchInput}
              placeholder="Pesquisar livros, autores, temas..."
              placeholderTextColor="#888888"
              value={pesquisa}
              onChangeText={setPesquisa}
            />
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

          {/* CADASTRAR LIVRO */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={abrirCadastro}
          >
            <Text style={styles.addButtonText}>
              ＋ Cadastrar novo livro
            </Text>
          </TouchableOpacity>

          {/* TÍTULO DOS LIVROS */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Livros em destaque
            </Text>

            <Text style={styles.seeAll}>
              {livrosFiltrados.length} livros
            </Text>
          </View>

          {/* CATEGORIAS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            <Text
              style={[
                styles.category,
                styles.categoryActive,
              ]}
            >
              Todos
            </Text>

            <Text style={styles.category}>
              Tecnologia
            </Text>

            <Text style={styles.category}>
              Educação
            </Text>

            <Text style={styles.category}>
              Ciências
            </Text>

            <Text style={styles.category}>
              Gestão
            </Text>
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
            livrosFiltrados.length === 0 && (
              <Text style={styles.emptyText}>
                {pesquisa
                  ? "Nenhum livro corresponde à pesquisa."
                  : "Nenhum livro encontrado."}
              </Text>
            )}

          {/* LIVROS RECEBIDOS DA API */}
          {!carregando &&
            erro === "" &&
            livrosFiltrados.map((livro) => (
              <BookCard
                key={livro.id}
                livro={livro}
                onEditar={() => abrirEdicao(livro)}
                onExcluir={() => excluirLivro(livro)}
              />
            ))}
        </ScrollView>

        {/* MENU INFERIOR */}
        <View style={styles.bottomNav}>
          <NavItem
            icon="🏠"
            label="Início"
            active
          />

          <NavItem
            icon="📖"
            label="Meus Livros"
          />

          <NavItem
            icon="✍️"
            label="Empréstimos"
          />

          <NavItem
            icon="👤"
            label="Perfil"
          />
        </View>

        {/* MODAL DE CADASTRO E EDIÇÃO */}
        <Modal
          visible={modalVisivel}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisivel(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>
                {livroEditando !== null
                  ? "Editar livro"
                  : "Cadastrar livro"}
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="Título do livro"
                value={titulo}
                onChangeText={setTitulo}
              />

              <TextInput
                style={styles.formInput}
                placeholder="Autor"
                value={autor}
                onChangeText={setAutor}
              />

              <TextInput
                style={styles.formInput}
                placeholder="Ano de publicação"
                value={ano}
                onChangeText={setAno}
                keyboardType="numeric"
              />

              <TextInput
                style={styles.formInput}
                placeholder="Categoria"
                value={categoria}
                onChangeText={setCategoria}
              />

              <TouchableOpacity
                style={styles.saveButton}
                onPress={salvarLivro}
              >
                <Text style={styles.saveButtonText}>
                  {livroEditando !== null
                    ? "Salvar alterações"
                    : "Cadastrar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={styles.cancelButtonText}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

// CARTÃO DOS LIVROS
type BookCardProps = {
  livro: Livro;
  onEditar: () => void;
  onExcluir: () => void;
};

function BookCard({
  livro,
  onEditar,
  onExcluir,
}: BookCardProps) {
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

      <View style={styles.bookActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={onEditar}
        >
          <Text style={styles.actionButtonText}>
            Editar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={onExcluir}
        >
          <Text style={styles.actionButtonText}>
            Excluir
          </Text>
        </TouchableOpacity>
      </View>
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

  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#222222",
    paddingVertical: 8,
  },

  addButton: {
    backgroundColor: GREEN,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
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
    flexWrap: "wrap",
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

  bookActions: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 8,
  },

  editButton: {
    backgroundColor: "#EAF7EF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  deleteButton: {
    backgroundColor: "#FDECEC",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  actionButtonText: {
    color: DARK_GREEN,
    fontWeight: "800",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 22,
  },

  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
  },

  modalTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: DARK_GREEN,
    marginBottom: 18,
  },

  formInput: {
    borderWidth: 1,
    borderColor: "#D5D5D5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 12,
    color: "#222222",
  },

  saveButton: {
    backgroundColor: GREEN,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 6,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 16,
  },

  cancelButton: {
    padding: 13,
    alignItems: "center",
    marginTop: 6,
  },

  cancelButtonText: {
    color: "#666666",
    fontWeight: "700",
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
