import unittest
from ci_scope import classify,scope
class Scope(unittest.TestCase):
    def test_visual(self): self.assertEqual(classify(["assets/financas/financas.css"]),("N1","finance"))
    def test_finance(self): self.assertEqual(classify(["assets/financas/financas.js"]),("N2","finance"))
    def test_arena_visual(self): self.assertEqual(classify(["assets/arena-logo-metalico.css"]),("N2","arena"))
    def test_arena_ui(self): self.assertEqual(classify(["assets/js/arena-results.js"]),("N2","arena"))
    def test_engine(self): self.assertEqual(classify(["assets/js/arena-state.js"]),("N3","all"))
    def test_shared(self): self.assertEqual(classify(["index.html","assets/financas/financas.css"]),("N3","all"))
    def test_mixed(self): self.assertEqual(classify(["assets/arena-logo-metalico.css","assets/financas/financas.css"]),("N3","all"))
    def test_unknown(self): self.assertEqual(classify([".github/workflows/player-pages.yml"]),("N3","all"))
    def test_empty(self): self.assertEqual(classify([]),("N3","all"))
    def test_invalid_base(self): self.assertEqual(scope("invalid"),("N3","all"))
if __name__=="__main__": unittest.main()
