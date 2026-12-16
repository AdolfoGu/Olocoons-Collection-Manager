import base64
import csv
import json
import pathlib
import tempfile
import unittest

from catalog_media import APPROVED, pack

class CatalogMediaTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=pathlib.Path(self.temp.name)
        self.media=self.root/"media"
        self.catalog=self.root/"catalog.json"
        self.key="olorocos-2002/personaje/skli"
        self.catalog.write_text(json.dumps({"generations":{"olorocos-2002":{}},
            "records":[{"id":self.key,"kind":"personaje"}]}),encoding="utf-8")
        self.filename="olorocos-2002/personaje/skli.png"
        path=self.media/"files"/self.filename
        path.parent.mkdir(parents=True)
        path.write_bytes(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4ioAAAAASUVORK5CYII="))
    def write(self,name,rights,filename=None):
        path=self.media/name
        path.parent.mkdir(parents=True,exist_ok=True)
        with path.open("w",encoding="utf-8",newline="") as f:
            w=csv.DictWriter(f,fieldnames=APPROVED);w.writeheader()
            w.writerow(dict(id=self.key,file=filename or self.filename,kind="ilustracion",
                source="fixture",credit="fixture",rights=rights))
    def test_private_is_opt_in(self):
        self.write("revision/olorocos-2002.csv","pendiente")
        self.assertEqual(pack(self.media,self.catalog,self.root/"normal"),{})
        result=pack(self.media,self.catalog,self.root/"preview",True)
        self.assertEqual(result[self.key]["rights"],"pendiente")
        self.assertTrue((self.root/"preview"/result[self.key]["path"]).is_file())
    def test_approved_takes_precedence(self):
        self.write("revision/olorocos-2002.csv","pendiente")
        self.write("aprobadas.csv","propia")
        result=pack(self.media,self.catalog,self.root/"preview",True)
        self.assertEqual(result[self.key]["rights"],"propia")
    def test_unreviewed_rejected_in_normal_manifest(self):
        self.write("aprobadas.csv","pendiente")
        with self.assertRaises(ValueError):
            pack(self.media,self.catalog,self.root/"normal")
    def test_wrong_generation_rejected(self):
        self.write("revision/olorocos-2002.csv","pendiente","o2-2004/personaje/skli.png")
        with self.assertRaises(ValueError):
            pack(self.media,self.catalog,self.root/"preview",True)
if __name__=="__main__":
    unittest.main()
