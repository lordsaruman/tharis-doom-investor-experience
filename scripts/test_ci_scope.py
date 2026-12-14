import unittest
from ci_scope import classify
class Scope(unittest.TestCase):
    def test_visual(self): self.assertEqual(classify(["assets/financas/financas.css"]), "N1")
    def test_function(self): self.assertEqual(classify(["assets/financas/financas.js"]), "N2")
    def test_shared(self): self.assertEqual(classify(["index.html","assets/financas/financas.css"]), "N3")
    def test_unknown(self): self.assertEqual(classify([".github/workflows/player-pages.yml"]), "N3")
    def test_empty(self): self.assertEqual(classify([]), "N3")
if __name__=="__main__": unittest.main()
