// App.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

// Replace this with your own API endpoint that returns JSON in the shape shown below.
// For demo purposes, we'll try to fetch this URL and fall back to local data if it fails.
const STUDENTS_URL = "https://example.com/api/students";

type Student = {
  id: string;
  firstName: string;
  lastName: string;
  classification: "Freshman" | "Sophomore" | "Junior" | "Senior" | string;
  socialClub: string;
  major: string;
};

// Fallback data used if fetch fails (or while you don’t have an API wired up).
const FALLBACK_STUDENTS: Student[] = [
  {
    id: "1",
    firstName: "Robert",
    lastName: "Smith",
    classification: "Sophomore",
    socialClub: "XBX",
    major: "Computer Science - IS",
  },
  {
    id: "2",
    firstName: "Dillon",
    lastName: "Daughrity",
    classification: "Junior",
    socialClub: "XBX",
    major: "Computer Science - SD",
  },
  {
    id: "3",
    firstName: "Emily",
    lastName: "Taylor",
    classification: "Senior",
    socialClub: "(none)",
    major: "IDD-Developer",
  },
  {
    id: "4",
    firstName: "Caleb",
    lastName: "Todd",
    classification: "Junior",
    socialClub: "EP",
    major: "Computer Science, Cybersecurity",
  },
  {
    id: "5",
    firstName: "Izzie",
    lastName: "Polania",
    classification: "Junior",
    socialClub: "OX",
    major: "IDD, Photography",
  },
  {
    id: "6",
    firstName: "Ella",
    lastName: "Wright",
    classification: "Junior",
    socialClub: "PKA",
    major: "Computer Science",
  },
];

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setErrorMsg(null);

        // Expecting JSON: Student[]
        // Example server response:
        // [
        //   { "id":"1","firstName":"Ava","lastName":"Nguyen","classification":"Sophomore","socialClub":"Robotics Club","major":"Computer Science" }
        // ]
        const res = await fetch(STUDENTS_URL, { method: "GET" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as Student[];

        if (isMounted) {
          setStudents(json);
        }
      } catch (e: any) {
        // Fallback to local data so the example still works
        if (isMounted) {
          setErrorMsg(
            `Using fallback data (fetch failed: ${
              e?.message ?? "unknown error"
            })`
          );
          setStudents(FALLBACK_STUDENTS);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, []);


  const q = query.trimEnd().toLowerCase()
  const filtered = students.filter((person) => {
      return person.firstName.toLowerCase().includes(q) || 
              person.lastName.toLowerCase().includes(q)
    }
  )

  const filteredWithMemoization = useMemo( ()=> {
    const q = query.trimEnd().toLowerCase()

    if(!q) return students

    return students.filter((person) => {
      return person.firstName.toLowerCase().includes(q) || 
              person.lastName.toLowerCase().includes(q)
    }
  )
  }, [query, students])

  const renderItem = ({ item }: { item: Student }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.name}>
          {item.firstName} {item.lastName}
        </Text>
        <Text style={styles.meta}>
          {item.classification} • {item.major}
        </Text>
        <Text style={styles.club}>Social club: {item.socialClub}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>College Students</Text>

      <TextInput
        placeholder="Search by first or last name..."
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.search}
        clearButtonMode="while-editing"
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading students…</Text>
        </View>
      ) : (
        <>
          {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>
                  No students match “{query}”.
                </Text>
              </View>
            }
            contentContainerStyle={
              filtered.length === 0 ? { flex: 1 } : undefined
            }
            keyboardShouldPersistTaps="handled"
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  search: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  loadingWrap: { flexDirection: "column", alignItems: "center", marginTop: 32 },
  loadingText: { marginTop: 8, color: "#555" },
  error: { marginBottom: 8, color: "#c00" },
  card: { paddingVertical: 12, paddingHorizontal: 8 },
  name: { fontSize: 18, fontWeight: "600" },
  meta: { marginTop: 2, color: "#444" },
  club: { marginTop: 2, color: "#666" },
  separator: { height: 1, backgroundColor: "#eee" },
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#666" },
});
